export type FloatingCaptionSegment = {
    /** Stable identifier of the segment. */
    key: string
    /** Original (source language) text. */
    text: string
    /** Translated text. Preferred over `text` in the default caption mode. */
    translatedText?: string | null
    /** Last-resort fallback, used only when both `text` and `translatedText` are empty. */
    displayText?: string | null
}

export type FloatingCaptionVariant = "regular" | "mini"

/**
 * Which text of a segment is rendered.
 * - `auto`: `translatedText`, falling back to `text` (default)
 * - `original`: `text`, falling back to `translatedText`
 * - `bilingual`: `text` followed by `translatedText` on the next line
 */
export type FloatingCaptionMode = "auto" | "original" | "bilingual"

export type FloatingCaptionAppearance = {
    /** Any React Native color string, e.g. `#111111`, `rgba(0,0,0,0.8)`. */
    backgroundColor?: string
    /** Caption text color. */
    textColor?: string
    /** Color of the duration label (and of the Android close icon). */
    durationColor?: string
    /** Caption font size in points / sp. Defaults to 19 (`regular`) or 15 (`mini`). */
    fontSize?: number
    /** Corner radius in points / dp. */
    cornerRadius?: number
}

export type FloatingCaptionVideo = {
    /** Remote URL (mp4, HLS, ...), `file://` URL or absolute file path. */
    uri: string
    /** HTTP headers sent with remote requests. */
    headers?: Record<string, string>
    /** Defaults to false: playback starts as soon as the video is ready. */
    paused?: boolean
    muted?: boolean
    /** 0 to 1. Defaults to 1. */
    volume?: number
    loop?: boolean
    /** Start position, applied once when `uri` is loaded. Use `seekFloatingVideoAsync` afterwards. */
    positionMs?: number
    /** How the picture fits the window. Defaults to `contain`. */
    resizeMode?: "contain" | "cover"
    /**
     * iOS only, read by `startFloatingCaptionAsync`. Uses the regular video Picture in Picture
     * with the system play / pause / skip controls. In exchange nothing can be drawn over
     * the picture: subtitles (`items`) and danmaku are not shown. Defaults to false.
     */
    systemControls?: boolean
}

/** A user comment that flies across the video once, right to left. */
export type FloatingDanmakuItem = {
    text: string
    /** Any React Native color string. Defaults to white. */
    color?: string
}

export type FloatingDanmakuOptions = {
    /** Which edge of the picture the lanes start from. Defaults to the edge the subtitles are not on. */
    position?: "top" | "bottom"
    /** Defaults to 14 (`regular`) or 12 (`mini`). */
    fontSize?: number
    /** Time one comment takes to cross the picture. Defaults to 6000. */
    durationMs?: number
    /** Maximum number of lanes. Defaults to 3. */
    maxLines?: number
    /** 0 to 1. Defaults to 1. */
    opacity?: number
}

export type FloatingCaptionOptions = {
    /** Size preset. Defaults to `regular`. */
    variant?: FloatingCaptionVariant
    /** Defaults to `auto`. */
    captionMode?: FloatingCaptionMode
    /** How many of the latest `items` are rendered. Defaults to 5. */
    maxVisibleItems?: number
    /** Text shown while there is nothing to render. Defaults to `Listening...`. */
    placeholder?: string
    /** Show an icon in the header. Defaults to true. */
    showIcon?: boolean
    /**
     * Icon to show instead of the app icon: an image name in the app bundle / asset
     * catalog on iOS, a drawable or mipmap resource name on Android.
     */
    iconName?: string
    /**
     * Plays a video in the floating window, with the captions drawn over it (iOS) or
     * below it (Android). Pass `null` in an update to remove the video again.
     */
    video?: FloatingCaptionVideo | null
    /**
     * Where the subtitles (`items`) go when a video is playing: over the top or bottom edge
     * of the picture on iOS, above or below it on Android. Defaults to `bottom`.
     */
    captionPosition?: "top" | "bottom"
    /** Appearance of comments sent with `sendFloatingDanmakuAsync`. */
    danmaku?: FloatingDanmakuOptions
    /** Show the duration label in the header. Defaults to true. */
    showDuration?: boolean
    appearance?: FloatingCaptionAppearance
    /** Android only. Show the close button in the header. Defaults to true. */
    showCloseButton?: boolean
    /** Android only. Allow dragging the overlay by its header. Defaults to true. */
    draggable?: boolean
    /** Android only. Initial top-left position in dp. Defaults to `{ x: 16, y: 120 }`. */
    position?: { x: number; y: number }
    /**
     * iOS only. What happens to the session after the user taps the window. The tap itself
     * always brings the app to the foreground (the system does not let apps change that)
     * and emits `press`.
     * - `stop` (default): the window is closed.
     * - `keep`: the session stays alive and the window comes back by itself the next time
     *   the app goes to the background.
     */
    iosTapBehavior?: "stop" | "keep"
    /**
     * Android only. What a tap on the captions or the video does besides emitting `press`.
     * - `none` (default): nothing; handle the `press` event yourself.
     * - `openApp`: brings the app to the foreground. The overlay stays.
     */
    androidTapBehavior?: "none" | "openApp"
    /**
     * iOS only. Audio session category applied on start when the session is still
     * `ambient` / `soloAmbient`. Picture in Picture needs an active, non-ambient
     * session. Use `none` if the app manages the audio session itself.
     * Defaults to `playAndRecord`.
     */
    iosAudioSession?: "playAndRecord" | "playback" | "none"
}

export type FloatingCaptionSnapshot = FloatingCaptionOptions & {
    items: FloatingCaptionSegment[]
    /**
     * Elapsed time in milliseconds. When provided, the native side keeps the label
     * ticking on its own, so it stays correct while JS is suspended in the background.
     */
    durationMs?: number
    /** Preformatted label rendered as-is. Ignored when `durationMs` is provided. */
    durationLabel?: string
    /** Freezes the native duration ticker. */
    isPaused?: boolean
    /** Not rendered. Carried for host apps that bridge snapshots natively. */
    isStopping?: boolean
    /** Not rendered. */
    recordingId?: string | null
    /** Not rendered. */
    sourceLanguage?: string | null
    /** Not rendered. */
    targetLanguage?: string | null
}

/**
 * Partial snapshot for `updateFloatingCaptionAsync`. `video` and `appearance` are merged
 * one level deep, so `{ video: { paused: true } }` keeps the current `uri`.
 */
export type FloatingCaptionUpdate = Omit<Partial<FloatingCaptionSnapshot>, "video" | "appearance"> & {
    video?: Partial<FloatingCaptionVideo> | null
    appearance?: FloatingCaptionAppearance
}

export type FloatingCaptionStartOptions = FloatingCaptionSnapshot & {
    /** Not rendered. */
    title?: string
}

export type FloatingCaptionStatus = {
    supported: boolean
    active: boolean
    permissionGranted: boolean
    platform: "ios" | "android" | "web" | "unknown"
    reason?: string
    /**
     * iOS only. How the window is drawn: `videoCall` (iPhone/iPad), `canvas` (an iPhone/iPad
     * app running on a Mac, captions drawn into the frames of a player PiP) or
     * `systemControls` (`video.systemControls`).
     */
    renderMode?: "videoCall" | "canvas" | "systemControls"
    /** Present while a video is loaded. */
    video?: {
        playing: boolean
        positionMs: number
        /** Missing for live streams and until the video is ready. */
        durationMs?: number
    }
}

export type FloatingCaptionEvent = {
    type:
        | "start"
        | "stop"
        | "press"
        | "error"
        | "videoReady"
        | "videoEnd"
        | "videoError"
        | "playbackToggle"
    /**
     * `playbackToggle` only (Mac canvas mode): the user pressed the window's play/pause
     * button. Answer by updating `isPaused`; the button follows it.
     */
    paused?: boolean
    /**
     * `stop` only: true when the user dismissed the surface (Android close button,
     * iOS system PiP controls) instead of the app calling `stopFloatingCaptionAsync`.
     */
    userInitiated?: boolean
    /**
     * iOS `stop` only: true when the window went away because of a tap with
     * `iosTapBehavior: "keep"`; it will be shown again when the app goes to the background.
     */
    resumable?: boolean
    /** iOS only. App state when the event happened, to tell a background stop from a foreground one. */
    appState?: "active" | "inactive" | "background"
    /** `error` and `videoError` only. */
    message?: string
    status: FloatingCaptionStatus
}

export type FloatingCaptionSubscription = {
    remove(): void
}

export type PipCaptionsNativeModule = {
    getStatusAsync(): Promise<FloatingCaptionStatus>
    requestPermissionAsync(): Promise<FloatingCaptionStatus>
    startAsync(options: Record<string, unknown>): Promise<FloatingCaptionStatus>
    updateAsync(snapshot: Record<string, unknown>): Promise<FloatingCaptionStatus>
    pauseAsync(paused: boolean): Promise<FloatingCaptionStatus>
    seekVideoAsync(positionMs: number): Promise<FloatingCaptionStatus>
    sendDanmakuAsync(items: Record<string, unknown>[]): Promise<FloatingCaptionStatus>
    stopAsync(): Promise<FloatingCaptionStatus>
    addListener(
        eventName: "onPipCaptionsStateChange",
        listener: (event: FloatingCaptionEvent) => void,
    ): FloatingCaptionSubscription
}
