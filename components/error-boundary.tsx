"use client";
import React from "react";
import ErrorFallback from "@/components/error-fallback";

interface Props {
  children: React.ReactNode;
  title?: string;
  message?: string;
  homeHref?: string;
  variant?: "default" | "admin" | "customer";
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/** Catches React render errors in children so the whole page doesn't go blank. */
export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          title={this.props.title}
          message={this.props.message}
          reset={this.reset}
          homeHref={this.props.homeHref}
          variant={this.props.variant}
        />
      );
    }
    return this.props.children;
  }
}
