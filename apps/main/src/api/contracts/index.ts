import type { OpenedContract } from "@ton/core";

import { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";
import { Address, beginCell, toNano } from "@ton/core";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useSendTransaction, useTonClient, useTonWallet } from "@arc/sdk";
import { NATIVE_TON_ADDRESS } from "@arc/shared/constants/tokens";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";

import { referrerAtom } from "@/atoms/user";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { BankRoute } from "@/constants/routes";

// prettier-ignore
import { sleep } from "@arc/shared/utils/sleep";

import type { Stake } from "./tact_BankJetton";

import { BankJetton, storeStake } from "./tact_BankJetton";

// prettier-ignore
import { type ReferralAddress, storeReferralAddress } from "./tact_BanksCrowdSaleV3";

import { StakeStorage } from "./tact_StakeStorage";

const BANK_JETTON_MASTER_ADDRESS = "EQAj1qW6WZTd7sd33Uk48O3TqxNPMjYrgwRHAcBM8RcQCQAD";
const BANK_CROWDSALE_ADDRESS = "EQDe0iw9l9-pyNmoS5eKnCc0dOTvKeW99CHw1P2mPe119nsZ";
const BANK_GAS_AMOUNT = 0.07;

const useJettonWalletAddressQuery = (walletAddress?: string, bankJettonMaster?: OpenedContract<BankJetton>) =>
  useQuery({
    queryKey: ["jetton-wallet-address", walletAddress, bankJettonMaster?.address],
    queryFn: async () => {
      if (!bankJettonMaster || !walletAddress) return;

      const res = await bankJettonMaster.getGetWalletAddress(Address.parse(walletAddress));

      return res.toString();
    },
    enabled: !!bankJettonMaster && !!walletAddress,
    staleTime: Infinity,
    gcTime: Infinity,
  });

const useStakeInfoQuery = (walletAddress?: string, unwrappedStakeStorage?: OpenedContract<StakeStorage>) =>
  useQuery({
    queryKey: ["stake-info", walletAddress, unwrappedStakeStorage?.address],
    queryFn: async () => {
      if (!unwrappedStakeStorage?.address || !walletAddress) return {};

      // NOTE: avoid node provider rate limit
      await sleep(1001);
      const res = await unwrappedStakeStorage?.getAmountTime(Address.parse(walletAddress));

      return {
        stakedAmount: res?.stakedAmount,
        calculatedAmount: res?.calculatedAmount,
        stakedTime: res?.time,
      };
    },
    enabled: !!unwrappedStakeStorage || !!walletAddress,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 5,
    refetchInterval: 15000,
  });

const useStakeAddressQuery = (walletAddress?: string, bankJettonMaster?: OpenedContract<BankJetton>) =>
  useQuery({
    queryKey: ["stake-address", walletAddress, bankJettonMaster?.address],
    queryFn: async () => {
      if (!bankJettonMaster || !walletAddress) return;

      const calculatedAddress = await bankJettonMaster.getCalculateStakeAddress(Address.parse(walletAddress));

      return calculatedAddress.toString();
    },
    enabled: !!bankJettonMaster && !!walletAddress,
    staleTime: Infinity,
    gcTime: Infinity,
  });

export const useBankContracts = (_walletAddress?: string) => {
  const { t } = useTranslation("bank");
  const navigate = useNavigate();

  const { data: tonClient } = useTonClient();
  const sendTransaction = useSendTransaction();
  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const activeWallet = useTonWallet();
  const referrerAddress = useAtomValue(referrerAtom);

  const tonBalance = useAssetBalance({ assetAddress: NATIVE_TON_ADDRESS, walletAddress: activeWallet?.address });

  const bankJettonMaster = useMemo(() => {
    if (!tonClient) {
      return;
    }
    const contract = BankJetton.fromAddress(Address.parse(BANK_JETTON_MASTER_ADDRESS));
    return tonClient.open(contract) as OpenedContract<BankJetton>;
  }, [tonClient]);

  const { data: jettonWalletAddress } = useJettonWalletAddressQuery(activeWallet?.address, bankJettonMaster);
  const { data: stakeAddress } = useStakeAddressQuery(activeWallet?.address, bankJettonMaster);

  const bankStakeStorage = useMemo(() => {
    if (!tonClient || !bankJettonMaster?.address || !stakeAddress) {
      return;
    }

    const contract = StakeStorage.fromAddress(Address.parse(stakeAddress));
    return tonClient.open(contract) as OpenedContract<StakeStorage>;
  }, [tonClient, bankJettonMaster?.address, stakeAddress]);

  const { data: stakeInfo, isLoading: isFetchingStakeInfo } = useStakeInfoQuery(
    activeWallet?.address,
    bankStakeStorage,
  );

  const stake = async (amount: bigint) => {
    if (!jettonWalletAddress) {
      toast.error(t("ERRORS.CANT_CALCULATE_STAKE_ADDRESS"));
      return;
    }

    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    if (BigInt(tonBalance || 0) < toNano(5 * BANK_GAS_AMOUNT)) {
      toast.error(t("ERRORS.INSUFFICIENT_TON_BALANCE"));
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    const { publicKey, walletVersion } = activeWallet;

    const body = beginCell()
      .store(
        storeStake({
          $$type: "Stake",
          query_id: 0n,
          amount,
        } as Stake),
      )
      .endCell()
      .toBoc()
      .toString("base64");

    const promise = sendTransaction.mutateAsync({
      mnemonics,
      publicKey,
      walletVersion,
      to: Address.parse(jettonWalletAddress),
      value: toNano(5 * BANK_GAS_AMOUNT),
      body,
    });

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    navigate(BankRoute.index);
  };

  const unstake = async () => {
    if (!jettonWalletAddress) {
      toast.error(t("ERRORS.CANT_CALCULATE_STAKE_ADDRESS"));
      return;
    }

    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    if (BigInt(tonBalance || 0) < toNano(BANK_GAS_AMOUNT)) {
      toast.error(t("ERRORS.INSUFFICIENT_TON_BALANCE"));
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    const { publicKey, walletVersion } = activeWallet;

    const promise = sendTransaction.mutateAsync({
      mnemonics,
      publicKey,
      walletVersion,
      to: Address.parse(BANK_JETTON_MASTER_ADDRESS),
      value: toNano(BANK_GAS_AMOUNT),
      body: beginCell().storeUint(0, 32).storeStringTail("Unstake").endCell().toBoc().toString("base64"),
    });

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    navigate(BankRoute.index);
  };

  const claim = async () => {
    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    if (BigInt(tonBalance || 0) < toNano(BANK_GAS_AMOUNT)) {
      toast.error(t("ERRORS.INSUFFICIENT_TON_BALANCE"));
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    const { publicKey, walletVersion } = activeWallet;

    const promise = sendTransaction.mutateAsync({
      mnemonics,
      publicKey,
      walletVersion,
      to: Address.parse(BANK_JETTON_MASTER_ADDRESS),
      value: toNano(BANK_GAS_AMOUNT),
      body: beginCell().storeUint(0, 32).storeStringTail("Claim").endCell().toBoc().toString("base64"),
    });

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    navigate(BankRoute.index);
  };

  const buy = async (amount: bigint) => {
    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

    const { publicKey, walletVersion } = activeWallet;

    let body = beginCell().storeUint(0, 32).storeStringTail("buyBank").endCell().toBoc().toString("base64");

    if (referrerAddress && isValidAddress(referrerAddress)) {
      body = beginCell()
        .store(
          storeReferralAddress({
            $$type: "ReferralAddress",
            referral: Address.parse(referrerAddress),
          } as ReferralAddress),
        )
        .endCell()
        .toBoc()
        .toString("base64");
    }

    const promise = sendTransaction.mutateAsync({
      mnemonics,
      publicKey,
      walletVersion,
      to: Address.parse(BANK_CROWDSALE_ADDRESS),
      value: amount + toNano(BANK_GAS_AMOUNT),
      body,
    });

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    navigate(BankRoute.index);
  };

  return {
    isLoading: isFetchingStakeInfo,
    stakedAmount: stakeInfo?.stakedAmount,
    calculatedAmount: stakeInfo?.calculatedAmount,
    stakedTime: stakeInfo?.stakedAmount,
    buy,
    stake,
    unstake,
    claim,
    PincodeModalComponent,
  };
};
