import Foundation
import UserNotifications

/**
 * Notification Service Extension of Remote Harness (#662). A push carries only a generic title, the
 * profile name and identifiers; this names the session (and, for a tool permission, the tool with its
 * short target) from the notification context the app keeps in the App Group
 * (`src/features/push/notification-context.ts`). Copied into the extension target by `app.config.ts`.
 * Anything missing, malformed or late leaves the push exactly as it was sent.
 */
final class NotificationService: UNNotificationServiceExtension {
  private var contentHandler: ((UNNotificationContent) -> Void)?
  private var original: UNNotificationContent?

  override func didReceive(
    _ request: UNNotificationRequest,
    withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void
  ) {
    self.contentHandler = contentHandler
    original = request.content
    let rewritten = NotificationRewriter.rewrite(request.content, context: NotificationContextReader.load())
    self.contentHandler = nil
    contentHandler(rewritten)
  }

  override func serviceExtensionTimeWillExpire() {
    guard let contentHandler, let original else { return }
    self.contentHandler = nil
    contentHandler(original)
  }
}

/// Reads the JSON document the app writes (`modules/notification-context`, same key and suite).
enum NotificationContextReader {
  static let key = "remoteHarness.notificationContext"

  static func load() -> [String: Any]? {
    guard
      let group = Bundle.main.object(forInfoDictionaryKey: "RemoteHarnessAppGroup") as? String,
      let json = UserDefaults(suiteName: group)?.string(forKey: key),
      let data = json.data(using: .utf8),
      let object = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any],
      object["v"] as? Int == 1
    else { return nil }
    return object
  }
}

enum NotificationRewriter {
  /**
   * Title: the session's title; subtitle: the push's own title ("Permission pending"); body: the tool
   * line of a known tool permission ("Bash · pnpm test"), else the push's body (the profile name).
   */
  static func rewrite(_ content: UNNotificationContent, context: [String: Any]?) -> UNNotificationContent {
    guard
      let computers = context?["computers"] as? [String: Any],
      let sessionId = content.userInfo["sessionId"] as? String,
      !sessionId.isEmpty
    else { return content }
    // The push's computer first, then any other (pushes from older daemons carry no id).
    let daemonId = content.userInfo["daemonId"] as? String
    let preferred = daemonId.flatMap { computers[$0] }
    let others = computers.filter { $0.key != daemonId }.map(\.value)
    let parts = ([preferred].compactMap { $0 } + others).compactMap { $0 as? [String: Any] }
    guard
      let part = parts.first(where: { (($0["sessions"] as? [String: String])?[sessionId]) != nil }),
      let title = (part["sessions"] as? [String: String])?[sessionId],
      !title.isEmpty,
      let mutable = content.mutableCopy() as? UNMutableNotificationContent
    else { return content }
    mutable.subtitle = content.title
    mutable.title = title
    if
      let requestId = content.userInfo["requestId"] as? String,
      let line = (part["requests"] as? [String: String])?[requestId],
      !line.isEmpty
    {
      mutable.body = line
    }
    return mutable
  }
}
