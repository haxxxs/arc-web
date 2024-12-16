import { Trans } from "react-i18next";
import { Link } from "react-router-dom";

export const NoWalletErrorToast: React.FC<{ i18nKey: string; onClick: () => void }> = ({ i18nKey, onClick }) => (
  <div>
    <Trans
      components={[
        <Link key="secret-key" className="text-accent" to="/import?mode=secret-key" onClick={onClick} />,
        <Link key="existing" className="text-accent" to="/import?mode=existing" onClick={onClick} />,
      ]}
      i18nKey={i18nKey}
    />
  </div>
);
