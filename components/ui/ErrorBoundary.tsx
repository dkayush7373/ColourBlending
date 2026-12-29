"use client";
import { Component } from "react";
import { t } from "../../lib/i18n/en";
import { EmptyState } from "./EmptyState";
import { Button } from "./Button";
export class ErrorBoundary extends Component<{ children: React.ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <EmptyState title={t.error}>
        <Button
          className="px-5"
          onClick={() => this.setState({ failed: false })}
        >
          {t.retry}
        </Button>
      </EmptyState>
    ) : (
      this.props.children
    );
  }
}
