import ExpoModulesCore
import UIKit

/// The Home Screen quick action the user picked, kept until JavaScript takes it (#666).
enum QuickActionStore {
  static let notification = Notification.Name("RemoteHarnessQuickAction")
  private static let lock = NSLock()
  private static var pending: [String: String]?

  /// `{ type, url }`: `newSession` and `waiting` are the static actions, `session` a dynamic one.
  static func receive(_ item: UIApplicationShortcutItem) {
    let action = ["type": item.type, "url": item.userInfo?["url"] as? String ?? ""]
    lock.lock()
    pending = action
    lock.unlock()
    NotificationCenter.default.post(name: notification, object: nil, userInfo: action)
  }

  /// The pending action, once: a later call (or the event) does not get it again.
  static func take() -> [String: String]? {
    lock.lock()
    defer { lock.unlock() }
    let action = pending
    pending = nil
    return action
  }

  /// Up to two live sessions (the list kept for Siri, waiting first) as dynamic quick actions.
  static func publish(sessionsJSON json: String) {
    let data = json.data(using: .utf8) ?? Data()
    let sessions = (try? JSONSerialization.jsonObject(with: data)) as? [[String: Any]] ?? []
    let items = sessions.prefix(maxSessions).compactMap { session -> UIApplicationShortcutItem? in
      guard
        let id = session["id"] as? String, !id.isEmpty,
        let title = session["title"] as? String, !title.isEmpty,
        let encoded = id.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed)
      else { return nil }
      return UIApplicationShortcutItem(
        type: "session",
        localizedTitle: title,
        localizedSubtitle: nil,
        icon: UIApplicationShortcutIcon(systemImageName: "text.bubble"),
        userInfo: ["url": "remoteharness://session/\(encoded)" as NSString]
      )
    }
    DispatchQueue.main.async {
      UIApplication.shared.shortcutItems = items
    }
  }

  /// iOS shows at most four quick actions; two are the static ones of the Info.plist.
  private static let maxSessions = 2
}

/// Receives the quick action from Expo's scene delegate, on a cold start and while running.
public final class VoiceAssistantAppDelegateSubscriber: ExpoAppDelegateSubscriber {
  public func application(
    _ application: UIApplication,
    performActionFor shortcutItem: UIApplicationShortcutItem,
    completionHandler: @escaping (Bool) -> Void
  ) {
    QuickActionStore.receive(shortcutItem)
    completionHandler(true)
  }
}
