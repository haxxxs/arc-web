import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";

import { authTokenAtom } from "@/atoms/user";
import { isNativeAddress } from "@/utils/isNativeAddress";

import marketAxiosInstance from ".";
import { type CreateOrderDTO, type CreateOrderRequestQuery } from "./useMyOrders";

const generateBody = (body: CreateOrderRequestQuery) => {
  // NOTE: format native TON frontend format to native TON backend format
  const parsedBody: CreateOrderRequestQuery = {
    ...body,
    fromAsset: {
      ...body.fromAsset,
      type: isNativeAddress(body.fromAsset.address) ? "ton" : "jetton",
    },
    toAsset: {
      ...body.toAsset,
      type: isNativeAddress(body.toAsset.address) ? "ton" : "jetton",
    },
  };

  // NOTE: backend checks only fromAmount, for this reason we need to reverse assets manually on frontend
  if (body.type === "buy") {
    return {
      ...parsedBody,
      fromAsset: parsedBody.toAsset,
      toAsset: parsedBody.fromAsset,
      fromValue: body.toValue,
      toValue: body.fromValue,
    };
  }

  return parsedBody;
};

export const useCreateOrderMutation = () => {
  const authToken = useAtomValue(authTokenAtom);

  return useMutation<CreateOrderDTO | undefined, { error: string }, CreateOrderRequestQuery>({
    mutationKey: ["order-confirm", authToken],
    mutationFn: async (body) => {
      if (!authToken) {
        return;
      }

      const response = await marketAxiosInstance.post<CreateOrderDTO>(`/order`, generateBody(body));
      return response.data;
    },

    gcTime: 0,
  });
};
