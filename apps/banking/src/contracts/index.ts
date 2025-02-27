import type { OpenedContract } from "@ton/core";

import { useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";
import { Address, beginCell, toNano } from "@ton/core";
import { CHAIN, useTonConnectUI } from "@tonconnect/ui-react";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonClient } from "@arc/sdk";
import { referrerAtom } from "@arc/shared/atoms/user";
import { useAssetBalance } from "@arc/shared/hooks/useAssetBalance";
import { useRateLimit } from "@arc/shared/hooks/useRateLimit";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";
import { sleep } from "@arc/shared/utils/sleep";

import { BankRoute } from "@/constants/routes";
import { NATIVE_TON_ADDRESS } from "@/constants/tokens";

// prettier-ignore
import { storeReferralAddress, type ReferralAddress } from "./tact_BanksCrowdSaleV3";
// prettier-ignore
import { BankJetton, storeStake, type Stake } from "./tact_BankJetton";

import { StakeStorage } from "./tact_StakeStorage";

const BANK_JETTON_MASTER_ADDRESS = "EQAj1qW6WZTd7sd33Uk48O3TqxNPMjYrgwRHAcBM8RcQCQAD";
const BANK_CROWDSALE_ADDRESS = "EQDe0iw9l9-pyNmoS5eKnCc0dOTvKeW99CHw1P2mPe119nsZ";
const BANK_GAS_AMOUNT = 0.07;

const promptPincode = async (_bb: string) => ["123456"];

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
      if (!unwrappedStakeStorage || !walletAddress) return {};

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

export const useBankContracts = (walletAddress?: string) => {
  const { t } = useTranslation("bank");

  const navigate = useNavigate();

  const { data: tonClient } = useTonClient();
  const [tc] = useTonConnectUI();
  const referrerAddress = useAtomValue(referrerAtom);

  const tonBalance = useAssetBalance({ assetAddress: NATIVE_TON_ADDRESS, walletAddress });

  const { canExecute: canClaim, recordExecution: recordClaim } = useRateLimit("claim", 30000);
  const { canExecute: canStake, recordExecution: recordStake } = useRateLimit("stake", 30000);
  const { canExecute: canUnstake, recordExecution: recordUnstake } = useRateLimit("unstake", 30000);

  const bankJettonMaster = useMemo(() => {
    if (!tonClient) {
      return;
    }

    const contract = BankJetton.fromAddress(Address.parse(BANK_JETTON_MASTER_ADDRESS));

    return tonClient.open(contract) as OpenedContract<BankJetton>;
  }, [tonClient]);

  const { data: jettonWalletAddress } = useJettonWalletAddressQuery(walletAddress, bankJettonMaster);
  const { data: stakeAddress } = useStakeAddressQuery(walletAddress, bankJettonMaster);

  const bankStakeStorage = useMemo(() => {
    if (!tonClient || !bankJettonMaster || !stakeAddress) {
      return;
    }

    const contract = StakeStorage.fromAddress(Address.parse(stakeAddress));

    return tonClient.open(contract) as OpenedContract<StakeStorage>;
  }, [tonClient, bankJettonMaster, stakeAddress]);

  const { data: stakeInfo, isLoading: isFetchingStakeInfo } = useStakeInfoQuery(walletAddress, bankStakeStorage);

  const stake = async (amount: bigint) => {
    if (!canStake()) {
      toast.error(t("ERRORS.TX_RATE_LIMITED"));
      return;
    }

    if (!jettonWalletAddress) {
      toast.error(t("ERRORS.CANT_CALCULATE_STAKE_ADDRESS"));
      return;
    }

    if (!walletAddress) {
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

    const promise = tc.sendTransaction({
      validUntil: Date.now() + 1000 * 60 * 5,
      network: CHAIN.MAINNET,
      messages: [
        {
          address: jettonWalletAddress,
          amount: toNano(5 * BANK_GAS_AMOUNT).toString(),
          payload: body,
        },
      ],
    });

    await toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    recordStake();
    navigate(BankRoute.index);
  };

  const unstake = async () => {
    if (!canUnstake()) {
      toast.error(t("ERRORS.TX_RATE_LIMITED"));
      return;
    }

    if (!jettonWalletAddress) {
      toast.error(t("ERRORS.CANT_CALCULATE_STAKE_ADDRESS"));
      return;
    }

    if (!walletAddress) {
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

    const promise = tc.sendTransaction({
      validUntil: Date.now() + 1000 * 60 * 5,
      network: CHAIN.MAINNET,
      messages: [
        {
          address: BANK_JETTON_MASTER_ADDRESS,
          amount: toNano(BANK_GAS_AMOUNT).toString(),
          payload: beginCell().storeUint(0, 32).storeStringTail("Unstake").endCell().toBoc().toString("base64"),
        },
      ],
    });

    await toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    recordUnstake();
    navigate(BankRoute.index);
  };

  const claim = async () => {
    if (!canClaim()) {
      toast.error(t("ERRORS.TX_RATE_LIMITED"));
      return;
    }

    if (!walletAddress) {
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

    const promise = tc.sendTransaction({
      validUntil: Date.now() + 1000 * 60 * 5,
      network: CHAIN.MAINNET,
      messages: [
        {
          address: BANK_JETTON_MASTER_ADDRESS,
          amount: toNano(BANK_GAS_AMOUNT).toString(),
          payload: beginCell().storeUint(0, 32).storeStringTail("Claim").endCell().toBoc().toString("base64"),
        },
      ],
    });

    await toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });

    recordClaim();
    navigate(BankRoute.index);
  };

  const buy = async (amount: bigint) => {
    if (!walletAddress) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error(t("ERRORS.OPERATION_CANCELLED"));
      return;
    }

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

    const amountToSend = (BigInt(amount) + toNano(BANK_GAS_AMOUNT)).toString();

    const promise = tc.sendTransaction({
      validUntil: Date.now() + 1000 * 60 * 5,
      network: CHAIN.MAINNET,
      messages: [
        {
          address: BANK_CROWDSALE_ADDRESS,
          amount: amountToSend,
          payload: body,
        },
      ],
    });

    await toast.promise(promise, {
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
  };
};
