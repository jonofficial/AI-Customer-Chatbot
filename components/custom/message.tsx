"use client";

import { Attachment, ToolInvocation } from "ai";
import { motion } from "framer-motion";
import { ReactNode } from "react";

import { BotIcon, UserIcon } from "./icons";
import { Markdown } from "./markdown";
import { PreviewAttachment } from "./preview-attachment";

export const Message = ({
  chatId,
  role,
  content,
  toolInvocations,
  attachments,
}: {
  chatId: string;
  role: string;
  content: string | ReactNode;
  toolInvocations: Array<ToolInvocation> | undefined;
  attachments?: Array<Attachment>;
}) => {
  return (
    <motion.div
      className={`flex flex-row gap-4 px-4 w-full md:w-[500px] md:px-0 first-of-type:pt-20`}
      initial={{ y: 5, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
    >
      <div className="size-[24px] border rounded-sm p-1 flex flex-col justify-center items-center shrink-0 text-zinc-500">
        {role === "assistant" ? <BotIcon /> : <UserIcon />}
      </div>

      <div className="flex flex-col gap-2 w-full">
        {content && typeof content === "string" && (
          <div className="text-zinc-800 dark:text-zinc-300 flex flex-col gap-4">
            <Markdown>{content}</Markdown>
          </div>
        )}

        {toolInvocations && (
          <div className="flex flex-col gap-4">
            {toolInvocations.map((toolInvocation) => {
              const { toolName, toolCallId, state } = toolInvocation;

              if (state === "result") {
                const { result } = toolInvocation;

                return (
                  <div key={toolCallId}>
                    {toolName === "searchFAQ" ? (
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">
                          📚 FAQ Result
                        </p>
                        {result.found ? (
                          <div className="space-y-2">
                            <p className="text-xs text-blue-700 dark:text-blue-400 font-semibold">
                              Q: {result.question}
                            </p>
                            <p className="text-xs text-blue-800 dark:text-blue-300">
                              A: {result.answer}
                            </p>
                            <p className="text-xs text-blue-600 dark:text-blue-500">
                              Confidence: {Math.round(result.confidence * 100)}%
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs text-blue-700 dark:text-blue-400">
                            No matching FAQ found
                          </p>
                        )}
                      </div>
                    ) : toolName === "escalateToHuman" ? (
                      <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4">
                        <p className="text-sm font-medium text-orange-900 dark:text-orange-300 mb-2">
                          👤 Escalated to Human Support
                        </p>
                        <p className="text-xs text-orange-800 dark:text-orange-300">
                          {result.message}
                        </p>
                      </div>
                    ) : toolName === "checkAccountStatus" ? (
                      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                        <p className="text-sm font-medium text-green-900 dark:text-green-300 mb-2">
                          ✓ Account Status
                        </p>
                        <p className="text-xs text-green-800 dark:text-green-300">
                          Status: {result.status}
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                          {result.message}
                        </p>
                      </div>
                    ) : toolName === "provideSupportResource" ? (
                      <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                        <p className="text-sm font-medium text-purple-900 dark:text-purple-300 mb-2">
                          📖 Helpful Resources
                        </p>
                        <p className="text-xs text-purple-800 dark:text-purple-300 mb-2">
                          {result.message}
                        </p>
                        {result.resources && result.resources.length > 0 && (
                          <div className="space-y-1">
                            {result.resources.map(
                              (resource: any, idx: number) => (
                                <a
                                  key={idx}
                                  href={resource.url}
                                  className="block text-xs text-purple-600 dark:text-purple-400 hover:underline"
                                >
                                  → {resource.title}
                                </a>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg p-4">
                        <pre className="text-xs text-gray-800 dark:text-gray-300 overflow-x-auto">
                          {JSON.stringify(result, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              } else {
                return (
                  <div key={toolCallId} className="skeleton">
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 animate-pulse">
                      <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4"></div>
                    </div>
                  </div>
                );
              }
            })}
          </div>
        )}

        {attachments && (
          <div className="flex flex-row gap-2">
            {attachments.map((attachment) => (
              <PreviewAttachment key={attachment.url} attachment={attachment} />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
