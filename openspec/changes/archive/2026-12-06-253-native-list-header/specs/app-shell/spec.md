## ADDED Requirements

### Requirement: System header material on iOS

On iOS the navigation headers SHALL NOT paint a color of their own: the bar shows the system material (Liquid Glass on iOS 26 and later, the chrome material blur before it), which follows the theme's light or dark scheme, and its title, back button and actions keep the theme's text color, so they stay readable in every theme. The leading tablet sidebar button SHALL be drawn like the trailing actions (no shared glass capsule around it). Android headers keep the theme background.

#### Scenario: Dark theme on iOS

- **WHEN** the dark theme is on and a screen with a header is open on an iPhone
- **THEN** the bar shows the dark system material, not an opaque fill, and its title reads in the theme's text color

#### Scenario: Light theme on iOS

- **WHEN** the Latte theme is on
- **THEN** the bar shows the light system material and the title and back button stay readable

#### Scenario: Android keeps its header

- **WHEN** the app runs on Android
- **THEN** headers keep the theme background color
