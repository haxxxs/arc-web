import type { OpenedContract } from "@ton/core";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Address, beginCell, toNano } from "@ton/core";
import { useAtomValue } from "jotai";

import { useSendTransaction, useTonClient, useTonWallet } from "@arc/sdk";

import { referrerAtom } from "@/atoms/user";
import { usePincodeModal } from "@/components/Pincode/usePincodeModal";
import { isValidAddress } from "@/utils/isValidAddress";

// prettier-ignore
import { type Stake, BankJetton, storeStake } from "./tact_BankJetton";
// prettier-ignore
import { type ReferralAddress, storeReferralAddress } from "./tact_BanksCrowdSaleV3";

import { StakeStorage } from "./tact_StakeStorage";

const BANK_JETTON_MASTER_ADDRESS = "EQAj1qW6WZTd7sd33Uk48O3TqxNPMjYrgwRHAcBM8RcQCQAD";
const BANK_CROWDSALE_ADDRESS = "EQDe0iw9l9-pyNmoS5eKnCc0dOTvKeW99CHw1P2mPe119nsZ";
const BANK_GAS_AMOUNT = 0.07;

export const useBankContracts = (walletAddress?: string) => {
  const { data: tonClient } = useTonClient();
  const sendTransaction = useSendTransaction();
  const { promptPincode, PincodeModalComponent } = usePincodeModal();
  const activeWallet = useTonWallet();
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
    if (!bankStakeStorage || !walletAddress) return;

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
      toast.error("Cant calculate stake address, please try again");
      return;
    }

    if (!activeWallet) {
      toast.error("No connected wallet found, please try again");
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error("Stake cancelled");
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
      loading: "Sending stake transaction...",
      success: "Stake transaction sent",
      error: "Stake failed, please try again",
    });
  };

  const unstake = async () => {
    if (!jettonWalletAddress) {
      toast.error("Cant calculate stake address, please try again");
      return;
    }

    if (!activeWallet) {
      toast.error("No wallet found, please try again");
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error("Unstake cancelled");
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
      loading: "Sending unstake transaction...",
      success: "Unstake transaction sent",
      error: "Unstake failed, please try again",
    });
  };

  const claim = async () => {
    if (!activeWallet) {
      toast.error("No wallet found, please try again");
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error("Claim cancelled");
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
      loading: "Sending claim transaction...",
      success: "Claim transaction sent",
      error: "Claim failed, please try again",
    });
  };

  const buy = async (amount: bigint) => {
    if (!activeWallet) {
      toast.error("No wallet found, please try again");
      return;
    }

    const mnemonics = await promptPincode("decode");
    if (!mnemonics) {
      toast.error("Buy cancelled");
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
      loading: "Sending buy transaction...",
      success: "Buy transaction sent",
      error: "Buy failed, please try again",
    });
  };

  return { isLoading, stakedAmount, calculatedAmount, stakedTime, buy, stake, unstake, claim, PincodeModalComponent };
};
