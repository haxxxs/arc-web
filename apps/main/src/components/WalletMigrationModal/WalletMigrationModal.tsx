import type { MigrationResult } from "@/utils/hooks/useWalletMigration";

import { Drawer } from "@arc/ui/drawer";

import { MigrationResults } from "@/utils/hooks/useWalletMigration";

export const WalletMigrationModal = ({
  mode,
  isOpen,
  onClose,
}: {
  mode: MigrationResult;
  isOpen: boolean;
  onClose: () => void;
}) => (
  <Drawer
    height={mode === MigrationResults.SUCCESS ? "md" : "lg"}
    isOpen={isOpen}
    title="Welcome to Wallet V2 🎉"
    onClose={onClose}
  >
    <div className="p-4">
      {mode === MigrationResults.SUCCESS && (
        <div className="text-headline text-center">
          <div>Your data has been successfully transferred. Enjoy an enhanced experience!</div>
          <br />
          <div className="text-center text-[40px]">🌞</div>
        </div>
      )}

      {mode === MigrationResults.TONCONNECT && (
        <div className="text-headline">
          <div>
            We&apos;re sorry, but support for TonConnect wallets has been discontinued. You can create a new wallet in
            the wallet menu or import your seed phrase from your old wallet.
          </div>
          <br />
          <div>
            If you wish to continue using TonConnect, you can access our previous application (Wallet V1) via link in
            our group.
          </div>
          <br />
          <div>
            In the future, we plan to introduce new dApp services, such as a catalog and marketplace on the web with
            TonConnect login.
          </div>
          <br />
          <div className="text-center text-[40px]">🥺👉👈</div>
        </div>
      )}
    </div>
  </Drawer>
);
