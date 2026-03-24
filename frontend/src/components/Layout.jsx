import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppFloatButton } from "./WhatsAppFloatButton";
import { ChatBotWidget } from "./ChatBotWidget";

export const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 animate-fade-in-up">{children}</main>
      <Footer />
      <ChatBotWidget />
      <WhatsAppFloatButton />
    </div>
  );
};
