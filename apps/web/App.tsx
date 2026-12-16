import React from "react";
import { ApolloProvider } from "@apollo/client";
import { BrowserRouter } from "react-router-dom";
import { webApolloClient } from "@web/apollo/webApolloClient";
import { AuthProvider } from "@web/providers/AuthProvider";
import { AppRouter } from "@web/router";
import "@web/styles/tokens.css";

export const App: React.FC = () => (
  <ApolloProvider client={webApolloClient}>
    <AuthProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </AuthProvider>
  </ApolloProvider>
);
