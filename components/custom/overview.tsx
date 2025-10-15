import { motion } from "framer-motion";

import Link from "next/link";
import { MessageIcon } from "./icons";

export const Overview = () => {
  return (
    <motion.div
      key="overview"
      className="max-w-[600px] mt-20 mx-4 md:mx-0"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ delay: 0.5 }}
    >
      <div className="border-none bg-muted/50 rounded-2xl p-6 flex flex-col gap-4 text-zinc-500 text-sm dark:text-zinc-400 dark:border-zinc-700">
        <p className="flex flex-row justify-center gap-4 items-center text-zinc-900 dark:text-zinc-50">
          <MessageIcon size={32} />
          <span className="text-xl font-semibold">AI Customer Support</span>
        </p>
        <p className="text-center text-lg font-medium text-zinc-700 dark:text-zinc-300">
          Welcome to our AI-powered customer support! 👋
        </p>
        <p>
          I&apos;m here to help you 24/7 with any questions or issues you might
          have. I can assist you with:
        </p>
        <ul className="list-disc list-inside space-y-2 ml-2">
          <li>Account management and settings</li>
          <li>Billing and payment questions</li>
          <li>Product information and features</li>
          <li>Technical support and troubleshooting</li>
          <li>Privacy and data security</li>
        </ul>
        <p>
          I have access to our comprehensive FAQ database and can provide
          instant answers to common questions. If I&apos;m unable to help with
          your specific issue, I&apos;ll connect you with a human support agent
          right away.
        </p>
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mt-2">
          <p className="text-blue-800 dark:text-blue-300 font-medium">
            💡 Tip:
          </p>
          <p className="text-blue-700 dark:text-blue-400 text-xs mt-1">
            Be specific about your question or issue for the best assistance. I
            understand natural language, so just type as you would normally
            speak!
          </p>
        </div>
      </div>
    </motion.div>
  );
};
