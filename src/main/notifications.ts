import { Notification } from 'electron'

/** Alle appens notifikationer går herigennem, så lydløs tilstand gælder dem alle. */
export class Notifier {
  constructor(private readonly isSilent: () => boolean) {}

  show(title: string, body: string): void {
    if (this.isSilent() || !Notification.isSupported()) return
    new Notification({ title, body }).show()
  }
}
