import type { OpenedContract } from "@ton/core";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Address, beginCell, toNano } from "@ton/core";
import { CHAIN, useTonConnectUI, useTonWallet } from "@tonconnect/ui-react";
import { useAtomValue } from "jotai";

import { useTranslation } from "@arc/i18n";
import { useTonClient } from "@arc/sdk";
import { referrerAtom } from "@arc/shared/atoms/user";
import { isValidAddress } from "@arc/shared/utils/isValidAddress";

// prettier-ignore
import type { Stake } from "./tact_BankJetton";
// prettier-ignore
import { type ReferralAddress, storeReferralAddress } from "./tact_BanksCrowdSaleV3";

import { BankJetton, storeStake } from "./tact_BankJetton";
import { StakeStorage } from "./tact_StakeStorage";

const BANK_JETTON_MASTER_ADDRESS = "EQAj1qW6WZTd7sd33Uk48O3TqxNPMjYrgwRHAcBM8RcQCQAD";
const BANK_CROWDSALE_ADDRESS = "EQDe0iw9l9-pyNmoS5eKnCc0dOTvKeW99CHw1P2mPe119nsZ";
const BANK_GAS_AMOUNT = 0.07;

const promptPincode = async (_bb: string) => ["123456"];

export const useBankContracts = (walletAddress?: string) => {
  const { t } = useTranslation("bank");

  const { data: tonClient } = useTonClient();
  const activeWallet = useTonWallet();
  const [tc] = useTonConnectUI();
  const referrerAddress = useAtomValue(referrerAtom);

  const [jettonWalletAddress, setJettonWalletAddress] = useState<string | undefined>(undefined);
  const [stakeAddress, setStakeAddress] = useState<string | undefined>(undefined);

  const bankJettonMaster = useMemo(() => {
    if (!tonClient) {
      return;
    }
    const contract = BankJetton.fromAddress(Address.parse(BANK_JETTON_MASTER_ADDRESS));
    return tonClient.open(contract) as OpenedContract<BankJetton>;
  }, [tonClient]);

  const bankStakeStorage = useMemo(() => {
    if (!tonClient || !bankJettonMaster || !stakeAddress) {
      return;
    }

    const contract = StakeStorage.fromAddress(Address.parse(stakeAddress));
    return tonClient.open(contract) as OpenedContract<StakeStorage>;
  }, [tonClient, bankJettonMaster, stakeAddress]);

  const [stakedAmount, setStakedAmount] = useState<bigint | undefined>(undefined);
  const [calculatedAmount, setCalculatedAmount] = useState<bigint | undefined>(undefined);
  const [stakedTime, setStakedTime] = useState<bigint | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!bankJettonMaster || !walletAddress) return;

    bankJettonMaster.getGetWalletAddress(Address.parse(walletAddress)).then((res) => {
      setJettonWalletAddress(res.toString());
    });
  }, [bankJettonMaster, walletAddress]);

  const getStakeInfo = useCallback(async () => {
    if (!walletAddress) {
      setStakedAmount(0n);
      setCalculatedAmount(0n);
      setStakedTime(0n);
      setIsLoading(false);
      return;
    }

    if (!bankStakeStorage) return;

    const unwrappedStakeStorage = await bankStakeStorage;

    try {
      const res = await unwrappedStakeStorage?.getAmountTime(Address.parse(walletAddress));
      setStakedAmount(res?.stakedAmount);
      setCalculatedAmount(res?.calculatedAmount);
      setStakedTime(res?.time);
    } catch (e) {
      console.debug({ e });
    } finally {
      setIsLoading(false);
    }
  }, [bankStakeStorage, walletAddress]);

  const getStakeAddress = useCallback(async () => {
    if (!bankJettonMaster || !walletAddress) return;

    const calculatedAddress = await bankJettonMaster.getCalculateStakeAddress(Address.parse(walletAddress));

    setStakeAddress(calculatedAddress.toString());
  }, [bankJettonMaster, walletAddress]);

  useEffect(() => {
    getStakeInfo();
  }, [getStakeInfo]);

  useEffect(() => {
    getStakeAddress();
  }, [getStakeAddress]);

  const stake = async (amount: bigint) => {
    if (!jettonWalletAddress) {
      toast.error(t("ERRORS.CANT_CALCULATE_STAKE_ADDRESS"));
      return;
    }

    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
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

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });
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

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });
  };

  const claim = async () => {
    if (!activeWallet) {
      toast.error(t("ERRORS.WALLET_NOT_CONNECTED"));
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

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });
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

    toast.promise(promise, {
      loading: t("TRANSACTION.LOADING"),
      success: t("TRANSACTION.SUCCESS"),
      error: t("TRANSACTION.ERROR"),
    });
  };

  return { isLoading, stakedAmount, calculatedAmount, stakedTime, buy, stake, unstake, claim };
};
