import LegalDocument from "@/components/LegalDocument";
import { SAMRIDDHI_GITHUB_URL } from "@/components/OpenSourceBadge";
import { LEGAL_CONTACT_EMAIL } from "@/lib/consent";

export default function TermsAndConditions() {
  return (
    <LegalDocument policy="terms">
      <p>
        Samriddhi is a free, open-source app for managing your personal finances. These terms cover
        your use of the hosted app, whether you use it as a guest, sign in or install it on your
        device.
      </p>

      <section>
        <h2>Accepting these terms</h2>
        <p>
          Selecting <strong>Accept &amp; Continue</strong> confirms that you agree to these terms
          and have reviewed the Privacy Policy. You can read both documents and visit the Help
          Center before deciding. If you do not agree, leave the workspace closed.
        </p>
        <p>
          Creating an account, importing guest data and enabling push notifications are separate
          choices. You can use the guest workspace without taking any of those steps.
        </p>
      </section>

      <section>
        <h2>What the app does</h2>
        <p>
          You enter income and expenses, set budgets, track recurring bills and savings goals, and
          review charts and reports. The app calculates totals from the information you enter.
          Recording a bill or changing its status does not schedule a payment, transfer money or
          update a bank account.
        </p>
        <p>
          Check important figures against your statements before relying on them. Samriddhi does not
          provide financial, investment, accounting, tax or legal advice. Consult a qualified
          professional if you need advice specific to your situation.
        </p>
      </section>

      <section>
        <h2>Accounts and shared devices</h2>
        <p>
          Use an account you control and protect your sign-in details. Only enter or import
          information you have permission to use. On a shared device, check that the guest records
          belong to you before importing them. An import leaves the original guest records in the
          same browser.
        </p>
        <p>
          Signing in with Google or email gives you a separate local workspace. Signing out does not
          erase your entries. Anyone who can access your browser storage may still be able to read
          them. Never put passwords, payment card security codes or one-time passcodes in
          transaction notes.
        </p>
      </section>

      <section>
        <h2>Offline use and keeping a copy</h2>
        <p>
          After the browser caches the app, you can work with local records offline. Signing in,
          receiving push messages and downloading updates require a connection. Features can vary
          with browser support, permissions and available storage.
        </p>
        <p>
          Your financial records do not sync across browsers or devices. Clearing site data, closing
          a private session or losing the device can permanently remove your only copy. Signing back
          in cannot recover it.
        </p>
        <p>
          Use <strong>Profile Settings → Download My Data</strong> regularly and before resetting a
          workspace or switching devices. Store the Excel file securely. It gives you a readable
          copy of your records, but Samriddhi cannot import that workbook to restore the app.
        </p>
      </section>

      <section>
        <h2>Notifications and reminders</h2>
        <p>
          If you enable push, public announcements may appear on your lock screen while the app is
          closed. You can turn notifications off in Profile Settings. Browsers and devices can
          delay, silence or block messages. Keep a separate reminder for important deadlines. Adding
          a recurring bill does not guarantee a push reminder.
        </p>
      </section>

      <section>
        <h2>External services and feedback</h2>
        <p>
          Firebase provides optional sign-in and push messaging. GitHub and your email provider
          handle feedback you choose to share through them. Their own terms and privacy policies
          apply when you use those services. Review your draft before sharing it and keep private
          information out of public issues.
        </p>
      </section>

      <section>
        <h2>Open-source license</h2>
        <p>
          The <a href={SAMRIDDHI_GITHUB_URL}>Samriddhi source code</a> is available under the{" "}
          <a href={`${SAMRIDDHI_GITHUB_URL}/blob/main/LICENSE`}>GNU General Public License v3.0</a>.
          You may run, study, modify and redistribute the software under that license. If you
          distribute copies or modified versions, follow its requirements for notices, licensing and
          providing source code. These terms do not restrict the rights the license grants you.
        </p>
      </section>

      <section>
        <h2>Availability and limits of liability</h2>
        <p>
          The app is provided “as is” and “as available”. The maintainers cannot guarantee
          uninterrupted access, error-free calculations or recovery of lost records. To the extent
          permitted by law, the maintainers and contributors disclaim warranties and liability for
          losses arising from use of the app, including data loss and service interruptions. You
          keep any rights and remedies that applicable law does not allow us to exclude.
        </p>
      </section>

      <section>
        <h2>Changes and questions</h2>
        <p>
          We show the current version and update date at the top of this page. When the version
          changes, Samriddhi asks you to review and accept the revised documents before continuing.
          For questions about these terms, email the Samriddhi maintainers at{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a>.
        </p>
      </section>
    </LegalDocument>
  );
}
