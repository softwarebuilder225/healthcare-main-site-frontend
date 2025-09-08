"use client";

import { useState } from "react";
import TiptapEditor from "@/components/ui/protocols/chat/TiptapEditor";

interface Comment {
  id: string;
  range: { index: number; length: number; text: string };
  text: string;
  author: string;
  timestamp: Date;
  resolved?: boolean;
}

export default function EditorPage() {
  const [content, setContent] = useState(`# Welcome to Your Editor

This supports **bold**, *italic*, and \`code\` markdown syntax.

## Features
- Clean, minimal design
- Text selection for comments
- Full markdown support
- No unnecessary dependencies

> Select any text above and add a comment!`);

  const [selectedText, setSelectedText] = useState("");
  const [selectedRange, setSelectedRange] = useState<any>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 text-center">
        Tiptap Editor with Commenting
      </h1>

      <TiptapEditor
        value={content}
        onChange={setContent}
        setSelectedText={setSelectedText}
        setSelectedRange={setSelectedRange}
        comments={comments}
      />
    </div>
  );
}
