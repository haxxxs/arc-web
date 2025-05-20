import { useMutation } from "@tanstack/react-query";
import { useAtomValue } from "jotai";

import { authTokenAtom } from "@/atoms/user";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";
import { isSameAddress } from "@/utils/isSameAddress";

import marketAxiosInstance from ".";
import { type CreateOrderDTO, type CreateOrderRequestQuery } from "./useMyOrders";

const generateBody = (body: CreateOrderRequestQuery) => {
  // NOTE: format native TON frontend format to native TON backend format
  const parsedBody: CreateOrderRequestQuery = {
    ...body,
    fromAsset: {
      ...body.fromAsset,
      type: isSameAddress(body.fromAsset.address, NATIVE_TON_ADDRESS) ? "ton" : body.fromAsset.type,
    },
    toAsset: {
      ...body.toAsset,
      type: isSameAddress(body.toAsset.address, NATIVE_TON_ADDRESS) ? "ton" : body.toAsset.type,
    },
  };

  // NOTE: backend checks only fromAmount, for this reason we need to reverse assets manually on frontend
  // if (body.type === "buy") {
  //   return {
  //     ...parsedBody,
  //     fromAsset: parsedBody.toAsset,
  //     fromValue: body.toValue,

  //     toAsset: parsedBody.fromAsset,
  //     toValue: body.fromValue,
  //   };
  // }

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
