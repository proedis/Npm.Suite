import type { AttachmentListLabels } from '../../forms/file-upload/AttachmentList';
import type { FileRejection } from '../../forms/file-upload/fileRules';


/* --------
 * Types Definition
 * -------- */

/**
 * Every word a thread shows or announces. The dates are formatted here too, from the ISO instants of the
 * messages, since the package has no library of dates: `day` over each day, `time` beside a name, `dateTime`
 * in the tooltip of a time.
 */
export interface ThreadLabels {
  /** The separator of a day: "Today", "Tuesday 15 December" */
  readonly day: (iso: string) => string;

  /** The time beside the name of an author: "09:30" */
  readonly time: (iso: string) => string;

  /** The whole instant, in the tooltip of a time: "Tuesday 15 December 2026, 09:30" */
  readonly dateTime: (iso: string) => string;

  /** After the text of a message changed: "(edited)" */
  readonly edited: string;

  /** The commands of a message, named by their tooltips */
  readonly reply: string;
  readonly edit: string;
  readonly delete: string;

  /** The buttons of the text being changed, what Save says while the change is on its way, and the line shown when it fails */
  readonly save: string;
  readonly saving: string;
  readonly cancel: string;
  readonly editError: string;

  /** The field of the composer: its name, its placeholder */
  readonly message: string;
  readonly placeholder: string;

  /** The button that sends, and what it says while the message is on its way */
  readonly send: string;
  readonly sending: string;

  /** The line shown when a message could not be sent: the text stays in the field */
  readonly sendError: string;

  /** The bar of the message being answered: "Replying to Mario Rossi", and its x */
  readonly replyingTo: (name: string) => string;
  readonly cancelReply: string;

  /** The list of the people a mention can name */
  readonly mentions: string;

  /** The clip of the composer */
  readonly attach: string;

  /** Name and tooltip of the x of a file waiting to be sent: "Remove photo.jpg". The label of `FileUpload` fits */
  readonly remove: (name: string, duplicateIndex?: number) => string;

  /** Announced after a clip or a drop: "2 files added, 1 rejected". The label of `FileUpload` fits */
  readonly added: (added: number, rejected: number) => string;

  /** Why a file was refused, and the size of one accepted */
  readonly rejection: (rejection: FileRejection) => string;
  readonly formatSize: (bytes: number) => string;

  /** The words of the attachments of a message */
  readonly attachments: AttachmentListLabels;
}
