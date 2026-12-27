import { getToken, clearAll } from "@/utils/cache";
import { ResultCodeEnum } from "@/enums/ResultCodeEnum";
import { CLIENT_CONFIG, getClientId } from "@/utils/clientManager";
// utils/request.ts
import { useUserStore } from "@/store/modules/user";
import { openLoginPopupGlobal } from "@/utils/loginPopupBridge";

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: any) => void;
}> = [];

function processQueue(error: any, token: string | null = null) {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error);
    } else {
      p.resolve(token!);
    }
  });
  failedQueue = [];
}

/**
 * 手动构建 URL 编码的参数字符串
 * 兼容微信小程序环境（没有 URLSearchParams 和 FormData）
 */
const buildQueryString = (data: any): string => {
  if (typeof data !== 'object' || data === null) {
    return String(data);
  }

  const parts: string[] = [];
  Object.keys(data).forEach(key => {
    const value = data[key];
    if (value !== undefined && value !== null) {
      // 对键和值进行 URL 编码
      const encodedKey = encodeURIComponent(key);
      const encodedValue = encodeURIComponent(String(value));
      parts.push(`${encodedKey}=${encodedValue}`);
    }
  });

  return parts.join('&');
};


/**
 * 处理数据格式
 * 如果是 application/x-www-form-urlencoded 类型，将对象转换为字符串
 * 完全兼容微信小程序环境
 */
const processData = (data: any, contentType?: string) => {
  // console.log("🔄 开始处理数据格式");
  // console.log("输入数据:", data);
  // console.log("数据类型:", typeof data);
  // console.log("Content-Type:", contentType);

  if (contentType && contentType.includes('application/x-www-form-urlencoded')) {
    // console.log("✅ 检测到 x-www-form-urlencoded 格式");

    // 如果是对象，转换为字符串
    if (typeof data === 'object' && data !== null) {
      // console.log("📦 数据是对象，开始转换...");

      // 使用手动构建函数
      const result = buildQueryString(data);
      // console.log("✅ 转换结果:", result);
      return result;
    } else if (typeof data === 'string') {
      // console.log("📄 数据已经是字符串格式");
      return data;
    }
  }

  // console.log("ℹ️ 不需要转换，直接返回");
  return data;
};

/**
 * 请求拦截器
 */
const requestInterceptor = async (config: any) => {
  // console.log("🔧 请求拦截器处理", config);

  // ✅ 公共接口：统一加 X-Client-Id（重点） 一定要先加clientId
  const clientId = getClientId() || CLIENT_CONFIG.CLIENT_ID;
  // console.log("登录使用的客户端ID:", clientId);

  if (clientId) {
    config.header = config.header || {};
    config.header["X-Client-Id"] = clientId;
  }

  // ✅ 公共接口直接放行
  if (config.url?.startsWith("/app-api/v1/auth")) {
    return config;
  }

  // 判断请求是否需要认证
  if (config.header?.auth === true) {
    const token = getToken();
    if (token) {
      config.header.Authorization = `Bearer ${token}`;
    }
  }

  // 如果配置中指定跳过认证，则不添加token
  if (config.skipAuth === true || config.header?.skipAuth === true) {
    return config;
  }
  const userStore = useUserStore();

  try {
    // 获取有效的token（会自动刷新）  // ❌ 删掉
    // const token = await userStore.getValidToken();

    const token = getToken();
    if (token && config.header) {
      config.header.Authorization = `Bearer ${token}`;
    }
  } catch (error: any) {
    // token刷新失败，需要重新登录
    if (error.message === "NOT_LOGGED_IN" || error.message === "NO_REFRESH_TOKEN") {
      // 跳转到登录页
      // uni.showModal({
      //   title: "提示",
      //   content: "登录已过期，请重新登录",
      //   showCancel: false,
      //   success: () => {
      //     uni.reLaunch({ url: "/pages/login/login" });
      //   },
      // });
    }
    return Promise.reject(error);
  }

  return config;
};

/**
 * 响应拦截器
 */
const responseInterceptor = (response: any) => {
  // console.log("🔧 响应拦截器处理", response);

  const resData = response.data;
  const config = response.config;

  // ✅ 公共接口直接放过
  if (config.url?.startsWith("/app-api/v1/auth")) {
    return resData;
  }

  // ✅ 建议把 skipAuth 的也加进去，避免被 401 刷新误伤
  // OAuth2 token 接口失败，直接 reject
  // ✅ OAuth2 token 接口：成功就返回，不 reject！
  // ✅ OAuth2 token 接口：HTTP 200 = 成功，不解构，不断言业务 code
  //承认：你的 /oauth2/token已经被包成业务结构了
  if (config.url?.includes("/oauth2/token" || config.header?.skipAuth === true)) {
    // Spring Authorization Server 成功时 statusCode 一定是 200
    if (resData.code === ResultCodeEnum.SUCCESS && resData.data?.access_token) {
      return Promise.resolve(resData.data); // ✅ 解构 data
    }
    // 只有真正的错误才 reject // 真正的错误（401 / 无 token）→ reject
    return Promise.reject(resData);
  }

  // 如果不是标准业务结构（比如 OAuth2 原生 / 第三方）
  //你最好留一个“非业务结构兜底”，不然以后换接口会疼
  if (resData.access_token) {
    return Promise.resolve(resData);
  }

  // 401 或 token 失效
  if (
    response.statusCode === 401 ||
    resData.code === ResultCodeEnum.TOKEN_INVALID ||
    resData.code === "A0230"
  ) {

    // ✅ 刷新 token 的接口自己 401，直接过期处理，别进队列
    if (config.url?.includes("/oauth2/token")) {
      handleTokenExpiredSync();
      return Promise.reject(resData);
    }

    return new Promise((resolve, reject) => {
      failedQueue.push({ resolve, reject });

      if (!isRefreshing) {
        isRefreshing = true;

        const userStore = useUserStore();
        userStore
          .refreshAccessToken()
          .then((newToken) => {
            processQueue(null, newToken);
            // ✅ 关键：用新 token 重试当前请求（你原来没重试，请求直接丢了）
            // 这里可选：resolve(重试结果)
          })
          .catch((err) => {
            processQueue(err, null);
            handleTokenExpiredSync(); // 只在这里跳转一次
          })
          .finally(() => {
            isRefreshing = false;
          });
      }
    });
  }

  // ✅ 普通业务接口：统一解构 data
  if (resData.code === ResultCodeEnum.SUCCESS) {
    return Promise.resolve(resData.data);
  }

  // ❌ 业务失败
  uni.showToast({
    title: resData.msg || "业务处理失败",
    icon: "none",
  });

  return Promise.reject({
    message: resData.msg || "业务处理失败",
    code: resData.code,
  });
};;;

/**
 * 统一的请求函数
 */
export default async function request<T>(options: UniApp.RequestOptions): Promise<T> {
  // console.log("=== 开始请求处理 ===");

  // 1. 记录环境变量
  // console.log("🔍 环境变量检查:", {
  //   "VITE_APP_API_URL": import.meta.env.VITE_APP_API_URL,
  //   "VITE_APP_BASE_API": import.meta.env.VITE_APP_BASE_API,
  //   "MODE": import.meta.env.MODE,
  //   "BASE_URL": import.meta.env.BASE_URL
  // });

  // 2. 记录传入的配置
  // console.log("🔍 传入的配置:", {
  //   url: options.url,
  //   method: options.method,
  //   data: options.data,
  //   header: options.header
  // });

  // 3. 检查URL和方法是否正确
  // if (options.url.includes('/login')) {
  //   console.error("❌ 警告：传入的URL包含/login，这可能被其他地方修改了！");
  //   console.error("❌ 原始URL应该是: /aioveu-auth/oauth2/token");
  // }
  //
  // if (options.method === 'GET' && options.url.includes('/oauth2/token')) {
  //   console.error("❌ 警告：登录接口应该是POST方法，但传入的是GET！");
  // }

  // 4. 确定baseApi
  let baseApi = import.meta.env.VITE_APP_API_URL;
  // console.log("1️⃣ 初始baseApi (from VITE_APP_API_URL):", baseApi);

  // if (baseApi.includes('192.168.1.2')) {
  //   console.error("❌ 发现硬编码的旧地址192.168.1.2！");
  // }

  // #ifdef H5
  baseApi = import.meta.env.VITE_APP_BASE_API;
  // console.log("2️⃣ H5环境下baseApi (from VITE_APP_BASE_API):", baseApi);
  // #endif

  // console.log("3️⃣ 最终使用的baseApi:", baseApi);

  // 5. 处理请求配置
  const processedConfig = { ...options };

  // 应用请求拦截器
  try {
    Object.assign(processedConfig, await requestInterceptor(processedConfig));
    // console.log("应用请求拦截器完成");
  } catch (error) {
    console.error("请求拦截器错误:", error);
    return Promise.reject(error);
  }

  // 处理数据格式
  const contentType =
    processedConfig.header?.["Content-Type"] || processedConfig.header?.["content-type"];
  processedConfig.data = processData(processedConfig.data, contentType);

  // 6. 创建完整URL
  const fullUrl = `${baseApi}${processedConfig.url}`;
  // console.log("4️⃣ 拼接的完整URL:", fullUrl);
  //
  // console.log("=== 结束请求处理参数 ===");

  return new Promise((resolve, reject) => {
    // console.log("🔧 创建Promise对象");

    // 构建最终请求头
    const requestHeaders = { ...processedConfig.header };

    console.log("构建最终请求头:{}", requestHeaders);

    // API 传入的 Authorization（Basic）优先级最高
    if (options.header?.Authorization) {
      requestHeaders.Authorization = options.header.Authorization;
    }
    console.log("[req] url:", fullUrl);
    console.log("[req] body:", processedConfig.data);
    console.log("[req] auth:", requestHeaders.Authorization);
    // console.log("🔧 最终请求配置:", {
    //   url: fullUrl,
    //   method: processedConfig.method,
    //   data: processedConfig.data,
    //   header: requestHeaders
    // });

    // 发起请求
    uni.request({
      url: fullUrl,
      method: processedConfig.method,
      data: processedConfig.data,
      header: requestHeaders,
      success: (response) => {
        // console.log("✅ 请求成功回调");
        // console.log("响应状态码:", response.statusCode);
        // console.log("响应数据:", response.data);
        // console.log("响应头:", response.header);

        const responseWithConfig = {
          ...response,
          config: processedConfig,
        };

        // console.log("打印响应：{}", response);

        // 应用响应拦截器
        try {
          const interceptorResult = responseInterceptor(responseWithConfig);
          // console.log("应用响应拦截器完成：{}", interceptorResult);
          // 如果拦截器返回了Promise.reject，走失败流程
          if (interceptorResult && interceptorResult.then) {
            interceptorResult.then(resolve).catch(reject);
            return;
          }

          // ❌ 下面这段代码，永远不可能执行
          const resData = response.data as ResponseData<T>;

          if (resData.code === ResultCodeEnum.SUCCESS) {
            //这里已经进行了数据解构
            resolve(resData.data);
          } else {
            uni.showToast({
              title: resData.msg || "业务处理失败",
              icon: "none",
            });
            reject({
              message: resData.msg || "业务处理失败",
              code: resData.code,
            });
          }
        } catch (error) {
          console.error("响应拦截器错误:", error);
          reject(error);
        }
      },
      fail: (error) => {
        console.log("❌ 请求失败:", error);

        // 网络错误处理
        let errorMessage = "网络请求失败";
        if (error.errMsg) {
          if (error.errMsg.includes("fail") || error.errMsg.includes("timeout")) {
            errorMessage = "网络连接失败，请检查网络";
          }
        }

        uni.showToast({
          title: errorMessage,
          icon: "none",
          duration: 2000,
        });

        reject({
          message: errorMessage,
          error,
        });
      },
    });
  });
}

let isTokenExpiredHandling = false;
let expiredHandledAt = 0;

//过期锁：弹窗打开后不要立刻解锁，加个较长冷却
function handleTokenExpiredSync() {
  console.log("[过期处理] 调用, handling=", isTokenExpiredHandling);

  const now = Date.now();
  // 5 秒内不重复处理（弹窗开着期间的所有 401 都吞掉）
  if (isTokenExpiredHandling || now - expiredHandledAt < 5000) {
    console.log("⚠️ 令牌过期处理正在进行中，跳过重复处理");
    return;
  }

  isTokenExpiredHandling = true;
  console.log("🔄 开始处理令牌过期");
  expiredHandledAt = now;
  try {
    clearAll();
  } catch (e) {
    console.warn("清除缓存失败:", e);
  }

  // ✅ 优先弹登录窗（在页面里）；没注册弹窗才回退到跳登录页
  let opened = false;
  try {
    opened = openLoginPopupGlobal();
  } catch (e) {
    console.error("[过期处理] 弹窗调用异常:", e);
  }
  console.log("[过期处理] 弹窗opened=", opened); // ← 关键

  if (opened) {
    // ✅ 不解锁！靠 expiredHandledAt 时间戳冷却，5秒内不再跳login
    setTimeout(() => {
      isTokenExpiredHandling = false;
    }, 5000);
    return;
  }

  // 没弹窗才跳 login
  setTimeout(() => {
    uni.showToast({
      title: "登录已过期，请重新登录",
      icon: "none",
      duration: 2000,
    });
  }, 100);

  setTimeout(() => {
    uni.reLaunch({
      url: "/packageA/pages/login/login",
    });
    isTokenExpiredHandling = false;
  }, 1500);
}
