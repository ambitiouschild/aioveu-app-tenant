import request from '@/utils/request'
import { OrderStatusEnum } from "@/packageD/enums/OrderStatusEnum";

const OMSORDERDETAIL_BASE_URL = "/aioveu/api/v8/app/oms/orders";
const OMSORDERITEM_BASE_URL = "/aioveu/api/v8/app/oms/oms-order-item";

const OmsOrderDetailAPI = {
  // 订单列表
  getOmsOrderDetail(orderSn: string, channel?: number) {
    return request<OrderDetailResponse>({
      url: `${OMSORDERITEM_BASE_URL}/detail/${orderSn}`,
      method: "GET",
      data: { orderSn, channel },
      header: {
        auth: true, // 需要认证
      },
    });
  },

  // 确认收货
  cancelOrder(orderSn: string) {
    return request({
      url: `${OMSORDERDETAIL_BASE_URL}/cancelOrder/${orderSn}`,
      method: "POST",
      data: { orderSn },
      header: {
        auth: true, // 需要认证
      },
    });
  },

  // 确认收货
  confirmReceipt(orderSn: string) {
    return request({
      url: `${OMSORDERDETAIL_BASE_URL}/confirmReceipt/${orderSn}`,
      method: "POST",
      data: { orderSn },
      header: {
        auth: true, // 需要认证
      },
    });
  },

  // 确认收货
  deleteOrder(orderSns: string) {
    return request({
      url: `${OMSORDERDETAIL_BASE_URL}/deleteOrders/${orderSns}`,
      method: "DELETE",
      data: { orderSns },
      header: {
        auth: true, // 需要认证
      },
    });
  },

};


export default OmsOrderDetailAPI;


/** 地址子类型 */
export interface AddressInfo {
  receiver: string;
  phone: string;
  detail: string;
}

/** 物流子类型 */
export interface LogisticsInfo {
  company: string;
  number: string;
  status?: string;
  statusText?: string;
}

/** 商品子类型 */
export interface GoodsItem {
  id?: number;
  title: string;
  image: string;
  spec?: string;
  price: number;
  quantity: number;
}

/** 信息列表项 */
export interface InfoItem {
  label: string;
  value: string;
}

/** 完整订单详情类型（与 OrderDetail 接口合并补充前端字段） */
export type OrderDetailState = OrderDetail & {
  goodsList: GoodsItem[];
  infoList: InfoItem[];
  address: AddressInfo | null;
  logistics: LogisticsInfo | null;
  expireTime: any;
  transactionId: string;
  logisticsType: number;
  logisticsTypeText: string;
  payMethod: string; // ✅ 补上
  remark: string; // ✅ 补上
  canReturn?: boolean; // ✅ 补上
};

// 定义接口
export interface OrderDetail {
  id: number | null;
  orderSn: string;
  status: OrderStatusEnum;
  statusDesc: string;
  createTime: string;
  payTime: string;
  transactionId: string;
  logisticsType: number;
  logisticsTypeText: string;
  goodsList: any[];
  infoList: any[];
  goodsAmount: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  address: { receiver: string; phone: string; detail: string } | null;
  logistics: { company: string; number: string; status?: string; statusText?: string } | null;
  canRefund: boolean;
  canRebuy: boolean;
  isCommented: boolean;
  expireTime: any;
}

export interface OrderDetailResponse {
  id?: number;
  orderSn?: string;
  status?: number;
  statusText?: string;
  statusDesc?: string;
  createTime?: string;

  transactionId?: string;
  logisticsType?: number;
  logisticsTypeText?: string;

  paymentTime?: string;
  deliveryTime?: string;
  receiveTime?: string;
  totalAmount?: number;
  paymentAmount?: number;
  couponAmount?: number;
  freightAmount?: number;
  receiverName?: string;
  receiverPhone?: string;
  receiverFullAddress?: string;
  deliveryCompany?: string;
  deliverySn?: string;
  deliveryStatus?: string;
  deliveryStatusText?: string;
  paymentMethodText?: string;
  remark?: string;
  canRefund?: boolean;
  canReturn?: boolean;
  canRebuy?: boolean;
  isCommented?: boolean;
  orderItems?: Array<{
    skuId?: number;
    spuName?: string;
    picUrl?: string;
    skuName?: string;
    price?: number;
    quantity?: number;
  }>;
}
