Pod::Spec.new do |s|
  s.name           = 'NotificationContext'
  s.version        = '1.0.0'
  s.summary        = 'Shares the notification context of Remote Harness with its Notification Service Extension.'
  s.description    = 'Writes session titles and short tool lines into the App Group the extension reads.'
  s.license        = 'MIT'
  s.author         = 'Remote Harness'
  s.homepage       = 'https://remoteharness.app'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = '*.swift'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
