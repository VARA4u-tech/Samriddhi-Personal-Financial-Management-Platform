import LegalDocument from "@/components/LegalDocument";
import { LEGAL_CONTACT_EMAIL } from "@/lib/consent";

export default function PrivacyPolicy() {
  return (
    <LegalDocument policy="privacy">
      <p>
        Samriddhi keeps your financial records in the browser where you enter them. You can use the
        app as a guest. Signing in gives you a separate workspace on this device. It does not upload
        your financial records or make them available on another device.
      </p>

      <section>
        <h2>What stays in your browser</h2>
        <p>
          Samriddhi uses your browser’s local storage to save income, expenses, merchant names,
          notes, categories, budgets, recurring bills and savings goals. It uses these entries to
          calculate balances, show reports and track your progress. Samriddhi does not connect to
          your bank.
        </p>
        <p>
          Your profile, currency, monthly income setting and in-app alerts also stay here. The
          browser remembers choices such as tour progress, notification preferences and the date and
          version of the agreement you accepted.
        </p>
        <p>
          These records have no scheduled expiry. Anyone with access to your browser profile may be
          able to read them. Signing out leaves them on the device. Use a separate browser profile
          on a shared computer.
        </p>
      </section>

      <section>
        <h2>Guest records and sign-in</h2>
        <p>
          If you choose <strong>Import My Data</strong>, Samriddhi copies missing guest records into
          your signed-in workspace in this browser. The originals stay in the guest workspace. You
          can skip the import and return to it in Profile Settings. Deleting a record in one
          workspace leaves the other copy intact.
        </p>
        <p>
          For email and password sign-in, Google’s Firebase Authentication processes your
          credentials. With Google sign-in it receives your Google account identity, which can
          include your email, name and profile picture. Firebase also processes IP addresses and
          browser information to help prevent abuse. Your browser saves a session so you can stay
          signed in between visits.
        </p>
        <p>
          Firebase keeps account information until the account is deleted. Its{" "}
          <a href="https://firebase.google.com/support/privacy">privacy and retention guide</a>{" "}
          explains how long it keeps authentication logs, installation identifiers and backup
          copies. Deleting an account and removing a push registration are separate actions.
        </p>
      </section>

      <section>
        <h2>Optional push notifications</h2>
        <p>
          Push notifications require a signed-in account, a supported browser and your permission.
          Firebase Cloud Messaging and the browser’s push service use an installation identifier and
          a registration token to deliver messages. Samriddhi saves the token and its last update
          time in Cloud Firestore under your account and a random device ID. The browser remembers
          the account and device IDs to manage that registration.
        </p>
        <p>
          The app does not send your financial entries to Firebase for notifications. Budget,
          recurring bill and savings alerts use general wording that omits amounts and names. Public
          announcements can show their full title and message on your lock screen.
        </p>
        <p>
          To stop push on this browser, choose <strong>Turn off notifications</strong> in Profile
          Settings while online. The app also tries to remove the registration when you sign out. A
          connection failure can leave a device record in Firestore. Blocking notifications in
          browser settings stops display but may leave that record in place.
        </p>
      </section>

      <section>
        <h2>Hosting and offline access</h2>
        <p>
          <a href="https://vercel.com/legal/privacy-notice">Vercel</a> serves the hosted app. Your
          browser may also request fonts from Google Fonts and preset avatar images from DiceBear.
          These requests can share your IP address, browser details and the requested resource with
          the provider. The app does not include advertising pixels or enable Firebase Analytics.
          Depending on your location, service providers may process request data in another country.
        </p>
        <p>
          A service worker saves app files, fonts and images in your browser’s cache so you can
          reopen the app offline. The cache is separate from your records. Clearing site data can
          remove both, including records for other accounts in this browser.
        </p>
      </section>

      <section>
        <h2>Feedback and messages</h2>
        <p>
          You can copy feedback, open an email draft or prepare a GitHub issue. If you include
          technical context, the app adds the page path and window size. Opening a GitHub draft
          sends its contents to GitHub in the link, even before you publish it. Published issues are
          public. Leave out financial details, passwords and device tokens.
        </p>
        <p>
          If you send an email, the maintainers receive your address and message to respond to your
          request. The contact and newsletter forms currently display a confirmation without sending
          their contents. For privacy requests, use the email below.
        </p>
      </section>

      <section>
        <h2>Exporting and deleting your data</h2>
        <p>
          In Profile Settings, <strong>Download My Data</strong> creates an Excel file with
          transactions, budgets, categories, savings goals and recurring expenses for the current
          workspace. Keep it private. The app cannot restore a workspace from this file.
        </p>
        <p>
          <strong>Reset Financial Data</strong> clears those records and in-app alerts in the
          current workspace and restores default categories. <strong>Reset Profile</strong> resets
          local profile settings and keeps financial records. Neither action deletes your Firebase
          account or any files you downloaded.
        </p>
        <p>
          To remove all local workspaces, turn off push, sign out and clear this site’s data in your
          browser. Repeat on each device you used. The maintainers cannot recover lost local
          records.
        </p>
      </section>

      <section>
        <h2>Privacy requests and policy updates</h2>
        <p>
          Email the Samriddhi maintainers at{" "}
          <a href={`mailto:${LEGAL_CONTACT_EMAIL}`}>{LEGAL_CONTACT_EMAIL}</a> to ask about your
          data, request access, correction or deletion of account or device information, or raise a
          concern. We may need to verify your account. Please describe your request without
          attaching financial records.
        </p>
        <p>
          Your rights depend on where you live and may include contacting your local data protection
          authority. When the policy version changes, the app asks you to review and accept the
          updated documents before you return to your workspace.
        </p>
      </section>
    </LegalDocument>
  );
}
