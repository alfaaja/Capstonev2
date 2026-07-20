import { Component, type ErrorInfo, type PropsWithChildren } from 'react';

import type { CrashReporter } from '../contracts/platform';

type Props = PropsWithChildren<{ reporter: CrashReporter }>;
type State = { hasError: boolean };

export class CrashReporterBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    this.setState({ hasError: true });
    void this.props.reporter.recordError(error, { componentStack: info.componentStack ?? 'unknown' });
  }

  public render() {
    return this.state.hasError ? null : this.props.children;
  }
}
