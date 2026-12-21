// This file renders the shared Real World Developers copyright and license notice.

import React from 'react';
import { formatAppVersion } from '../../services/version-service';

interface CopyrightNoticeProps {
  className?: string;
}

export function CopyrightNotice({ className = '' }: CopyrightNoticeProps): React.JSX.Element {
  return (
    <div className={`flex items-center gap-2 text-xs sm:text-sm text-slate-400 ${className}`.trim()}>
      <img src="/favicon.svg" alt="Real World Developers" className="h-4 w-4 sm:h-5 sm:w-5 opacity-90" />
      <span>© 2026 Real World Developers · MIT License · {formatAppVersion()}</span>
    </div>
  );
}
