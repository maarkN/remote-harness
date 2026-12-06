import ExpoModulesCore

/**
 * The notification context (#662): a JSON document the app keeps in the App Group so its
 * Notification Service Extension can name the session and the tool of a push whose payload holds
 * only identifiers. Same key and suite as `extension/NotificationService.swift`.
 */
public final class NotificationContextModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NotificationContext")

    Function("setContext") { (json: String) in
      NotificationContextStore.defaults?.set(json, forKey: NotificationContextStore.key)
    }

    Function("getContext") { () -> String? in
      NotificationContextStore.defaults?.string(forKey: NotificationContextStore.key)
    }
  }
}

enum NotificationContextStore {
  static let key = "remoteHarness.notificationContext"

  /// The App Group the app config writes into the Info.plist (`RemoteHarnessAppGroup`).
  static var defaults: UserDefaults? {
    guard let group = Bundle.main.object(forInfoDictionaryKey: "RemoteHarnessAppGroup") as? String else {
      return nil
    }
    return UserDefaults(suiteName: group)
  }
}
