export const metadata = {
  title: "Terms of Use",
  description: "Terms of Use for YonoGameKaaTufan",
};

export default function TermsOfUsePage() {
  return (
    <div className="container-main py-12 md:py-20">
      <div className="max-w-4xl mx-auto bg-navy-light rounded-2xl p-8 md:p-12 shadow-xl border border-navy-light">
        <h1 className="text-3xl md:text-5xl font-bold mb-8 text-white" style={{ fontFamily: "var(--font-heading)" }}>
          Terms of Use
        </h1>
        
        <div className="space-y-6 text-gray-300 leading-relaxed">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>
            By accessing and using YonoGameKaaTufan ("we," "our," or "us"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>

          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">2. Description of Service</h2>
          <p>
            YonoGameKaaTufan provides users with access to a rich collection of resources, including various gaming and application APK downloads. You understand and agree that the Service is provided "AS-IS" and that we assume no responsibility for the timeliness, deletion, mis-delivery or failure to store any user communications or personalization settings.
          </p>

          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">3. User Conduct</h2>
          <p>
            You agree to use our website only for lawful purposes. You are prohibited from violating or attempting to violate the security of the website, including accessing data not intended for you, or logging into a server or account which you are not authorized to access.
          </p>

          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">4. Intellectual Property</h2>
          <p>
            All content on this website, including but not limited to text, graphics, logos, and images, is the property of YonoGameKaaTufan or its content suppliers and is protected by international copyright laws. The APK files and specific game properties are the copyright of their respective owners and developers.
          </p>

          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">5. Disclaimer of Warranties & Limitation of Liability</h2>
          <div className="p-6 bg-red-950/30 border-l-4 border-red-500 rounded-r-lg mb-6">
            <h3 className="text-xl font-bold text-red-400 mb-2 uppercase tracking-wide">⚠️ Explicit Warning</h3>
            <p className="text-red-200/90 font-medium leading-relaxed">
              You expressly understand and agree that your use of the service is at your sole risk. The service is provided on an "AS IS" and "AS AVAILABLE" basis. YonoGameKaaTufan, its owners, and operators shall not be liable for any direct, indirect, incidental, special, consequential, or exemplary damages, including but not limited to, damages for loss of profits, goodwill, use, data or other intangible losses resulting from the use or the inability to use the service, or any applications downloaded from this site.
            </p>
            <p className="text-red-200/90 font-bold leading-relaxed mt-2 uppercase">
              Play at your own risk. Download at your own risk. We are not responsible for any financial losses or damages under any circumstances.
            </p>
          </div>

          <h2 className="text-2xl font-semibold text-white mt-8 mb-4">6. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. We do so by posting and drawing attention to the updated terms on the Site. Your decision to continue to visit and make use of the Site after such changes have been made constitutes your formal acceptance of the new Terms of Use.
          </p>
        </div>
      </div>
    </div>
  );
}
