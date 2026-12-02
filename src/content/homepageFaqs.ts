import { product, site } from "@/config/product";

export const homepageFaqs = [
  {
    q: "Does Foldora upload my files?",
    a: "No. Foldora's organization workflow analyzes supported files locally on your computer instead of uploading them to a cloud organizer.",
  },
  {
    q: "Can I preview changes before files move?",
    a: "Yes. Foldora is built around a review step so you can inspect proposed folders and filenames before applying changes.",
  },
  {
    q: "Can I undo changes?",
    a: "Keep a current backup before bulk moves or renames. If guaranteed recovery is essential to your workflow, confirm the current release's recovery limits with support before purchasing.",
  },
  {
    q: "Does it require a subscription?",
    a: `No. Foldora is sold as a ${product.price.billing} for ${product.price.display}.`,
  },
  {
    q: "Which operating systems are supported?",
    a: `The released Windows 1.0.4 app is for Windows 10/11 on x64 PCs. A separate Mac package is published; contact ${site.supportEmail} before paying to confirm package delivery and license compatibility for your Mac.`,
  },
  {
    q: "Which languages does Foldora currently support?",
    a: "The current release uses an English interface and generates English folder and category labels. Files with names in other languages may be scanned, but localized organization output is not currently guaranteed.",
  },
  {
    q: "What kinds of files can it organize?",
    a: "Foldora is positioned for messy folders containing PDFs, documents, spreadsheets, presentations, screenshots, images, archives, installers, invoices, work files, and research files.",
  },
  {
    q: "Does it work without internet?",
    a: "File analysis runs locally and does not upload your files to a cloud organizer. Internet access is needed for purchase, download, license activation, periodic license validation, and updates.",
  },
  {
    q: "How do I install it?",
    a: "Follow Foldora's installation guide for your operating system and activate your license. Then start with a small folder and review the plan before applying changes.",
  },
  {
    q: "What happens if it does not work on my device?",
    a: `Contact ${site.supportEmail} with your operating-system version, downloaded filename and exact error message. If your download or activation instructions are missing, include order details privately. Gumroad's posted 14-day refund policy covers unresolved system-compatibility issues after contacting support; read its full terms at checkout.`,
  },
];
