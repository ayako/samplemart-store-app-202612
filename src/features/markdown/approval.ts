export type StoreRole = "staff" | "leader";

export interface MarkdownApproval {
  approved: boolean;
  approvedBy: StoreRole;
}

export class MarkdownApprovalError extends Error {
  constructor() {
    super("値引き提案の承認には売場リーダー以上の権限が必要です。");
    this.name = "MarkdownApprovalError";
  }
}

export function approveMarkdown(role: StoreRole): MarkdownApproval {
  if (role !== "leader") {
    throw new MarkdownApprovalError();
  }
  return { approved: true, approvedBy: role };
}
