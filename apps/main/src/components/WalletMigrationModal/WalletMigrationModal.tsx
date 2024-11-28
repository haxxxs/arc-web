import type { MigrationResult } from "@/utils/hooks/useWalletMigration";

import { Drawer } from "@arc/ui/drawer";

import { MigrationResults } from "@/utils/hooks/useWalletMigration";

import { ShowMainButton } from "../MainButton";

export const WalletMigrationModal = ({
  mode,
  isOpen,
  onClose,
}: {
  mode: MigrationResult;
  isOpen: boolean;
  onClose: () => void;
}) => (
  <ShowMainButton hidden={!isOpen} title={mode === MigrationResults.SUCCESS ? "Woo hoo" : "Okay"} onClick={onClose}>
    <Drawer
      height={mode === MigrationResults.SUCCESS ? "sm" : "md"}
      isOpen={isOpen}
      title={mode === MigrationResults.SUCCESS ? "Welcome to Wallet V2 🎉" : "Welcome to Wallet V2"}
      onClose={onClose}
    >
      <div className="p-4">
        {mode === MigrationResults.SUCCESS && (
          <div className="text-headline text-center">
            <div>Your data has been successfully transferred. Enjoy an enhanced experience!</div>
            <br />
          </div>
        )}

        {mode === MigrationResults.TONCONNECT && (
          <div className="text-headline">
            <div>
              We regret to inform you that support for TonConnect has been discontinued.
              <br />
              <br />
              You can create a new wallet within our Mini App or import an existing seed phrase from the Architec.ton
              wallet.
              <br />
              <br />
              If needed, you can access the previous version of the Mini App with TonConnect support in the
              &quot;Settings&quot; section.
            </div>
            <br />
          </div>
        )}
      </div>
    </Drawer>
  </ShowMainButton>
);
