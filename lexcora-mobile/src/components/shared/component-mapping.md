# React Native mappings for `lexcora-frontend/src/components/ui`

Paper components + NativeWind utility classes to mirror the web kit.

| Web component | React Native replacement (Paper + NativeWind) |
| --- | --- |
| accordion | `List.Accordion` groups with `List.Item`; use `className="bg-white rounded-lg"` |
| alert-dialog | `Portal` + `Dialog` with `Dialog.Actions` for confirm/cancel flows |
| alert | `Banner` or `HelperText` with tone classes (`bg-red-50` / `bg-green-50`) |
| avatar | `Avatar.Image` / `Avatar.Text`, size modifiers via `className` |
| badge | `Badge` overlaid on icons using `className="absolute -top-1 -right-1"` |
| breadcrumb | `List.Item` row with `ChevronRight` icons from `react-native-paper` icons; wrap in `ScrollView` for overflow |
| button | `Button` variants (`mode="contained" | "outlined" | "text"`) + NativeWind spacing/rounding |
| calendar | `react-native-paper-dates` `DatePickerModal` + inline `Calendar` for range selection |
| card | `Card` / `Card.Title` / `Card.Content` with `elevation` and `className` for padding |
| chart | `victory-native` or `react-native-svg` wrapped in `Card`; theme colors via NativeWind |
| checkbox | `Checkbox.Android` or `Checkbox.Item` in list rows |
| collapsible | `Animated.View` controlled by `Pressable` + `LayoutAnimation` or `Reanimated` for smooth expand/collapse |
| command | Use `Searchbar` with `FlatList` suggestions rendered inside a `Portal` for command palette UX |
| custom-modal | `Portal` + `Modal` or `Dialog`; backdrop styling with `className="bg-black/40"` |
| date-picker | `DatePickerModal` from `react-native-paper-dates`; NativeWind for field styling |
| datetime-input | `TextInput` paired with `DatePickerModal`; show combined date/time preview chip |
| datetime-picker | Combine `DatePickerModal` + `TimePickerModal` stacked in a `Portal` |
| dialog | `Dialog` with `Dialog.Title`, `Dialog.Content`, `Dialog.Actions` for confirmations |
| dropdown-menu | `Menu` anchored to `IconButton`; animate with `easing` props + `className="rounded-lg"` |
| export-buttons | `Button` group with icons (CSV/XLS/PDF) using `IconButton` inside `Button` rows |
| input | `TextInput` variants; use `mode="outlined"` and `className="bg-white"` |
| label | `Text` with `variant="labelMedium"`; pair with `TextInput` and `className="text-slate-600"` |
| navigation-menu | `Drawer` or `List.Section` + `List.Item` for side navigation; combine with `DrawerLayoutAndroid` on Android |
| pagination | `SegmentedButtons` or `Button` group with current page chip; integrate with `MobileDataTable` meta |
| popover | `Menu` or `Popover` from `react-native-popover-view`; anchor to `IconButton` |
| radio-group | `RadioButton.Group` with `RadioButton.Item` list rows |
| scroll-area | `ScrollView` with `contentContainerStyle` padding; add `refreshControl` for pull-to-refresh |
| searchable-combobox | `Searchbar` + `FlatList` suggestions inside `Portal` modal; highlight selection with `className` |
| select | `Menu` + `List.Item` options; for forms, wrap `TextInput` as anchor with caret icon |
| separator | `Divider` with `className="my-2"` |
| sheet | `Portal` + `BottomSheetModal` (via `@gorhom/bottom-sheet`) themed with Paper colors |
| sidebar | `DrawerNavigator` or `DrawerLayoutAndroid` + `List.Item` entries; keep active item styling with NativeWind |
| skeleton | `ActivityIndicator` for inline, or `react-native-skeleton-placeholder` blocks within `Card` |
| slider | `Slider` from `@react-native-community/slider` wrapped in `List.Item` label/value row |
| table | Use `MobileDataTable` (FlashList) with `Card` rows and `Divider` separators |
| tabs | `Tabs` from Expo Router or `SegmentedButtons` for inline tab sets |
| textarea | `TextInput` with `multiline` and `numberOfLines`, `mode="outlined"` |
| tooltip | `Tooltip` from `react-native-paper` (if enabled) or `react-native-walkthrough-tooltip`; anchor to icons/buttons |
