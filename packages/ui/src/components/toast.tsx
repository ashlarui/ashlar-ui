import { Toast as KToast, toaster } from "@kobalte/core/toast";
import type { JSX } from "@solidjs/web";
import { Show, createSignal, onSettled, type Accessor } from "solid-js";
import { CheckCircleIcon, InfoIcon, LoaderIcon, WarningIcon, XCircleIcon, XIcon } from "../icons";
import { cn } from "../lib/utils";

export type ToastType = "default" | "success" | "error" | "warning" | "info" | "loading";
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToastOptions = {
  description?: JSX.Element;
  type?: ToastType;
  /** A button inside the toast. Picking it closes the toast unless `onClick` calls `preventDefault()`. */
  action?: { label: string; onClick: (event: MouseEvent) => void };
  /** Time on screen in ms. `Infinity` keeps it open until closed. */
  duration?: number;
  /** A custom icon in place of the type's. */
  icon?: JSX.Element;
  /** Called when the toast closes, by any means. */
  onDismiss?: () => void;
};

type ToastData = ToastOptions & { title: JSX.Element };
type ToastMessage = JSX.Element | { title: JSX.Element; description?: JSX.Element };

const setters = new Map<number, (d: ToastData) => void>();

const typeIcon = (type?: ToastType) => {
  switch (type) {
    case "success":
      return <CheckCircleIcon class="text-success-text" />;
    case "error":
      return <XCircleIcon class="text-destructive-text" />;
    case "warning":
      return <WarningIcon class="text-warning-text" />;
    case "info":
      return <InfoIcon class="text-muted-foreground" />;
    case "loading":
      return <LoaderIcon class="animate-spin text-muted-foreground motion-reduce:animate-none" />;
    default:
      return undefined;
  }
};

function ToastView(props: { toastId: number; data: Accessor<ToastData> }) {
  const d = () => props.data();
  const icon = () => d().icon ?? typeIcon(d().type);
  return (
    <KToast
      toastId={props.toastId}
      duration={d().duration === Infinity ? undefined : d().duration}
      persistent={d().duration === Infinity || d().type === "loading"}
      priority={d().type === "error" ? "high" : "low"}
      onSwipeEnd={() => d().onDismiss?.()}
      data-slot="toast"
      class={cn(
        "pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-xl bg-popover p-4 pe-10 text-popover-foreground shadow-surface outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4.5 [&_svg]:shrink-0",
        "data-opened:animate-in data-opened:fade-in-0 data-opened:slide-in-from-bottom-4 data-opened:duration-standard data-opened:ease-ash",
        "data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:duration-quick data-closed:ease-exit",
        "data-[swipe=move]:translate-x-(--kb-toast-swipe-move-x) data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:animate-out data-[swipe=end]:slide-out-to-right-full",
        "motion-reduce:data-opened:[--tw-enter-translate-y:0] motion-reduce:data-closed:[--tw-exit-scale:1]",
      )}
    >
      <Show when={icon()}>
        <span class="mt-px flex">{icon()}</span>
      </Show>
      <div class="flex min-w-0 flex-1 flex-col gap-0.5">
        <KToast.Title class="text-ui font-medium">{d().title}</KToast.Title>
        <Show when={d().description}>
          <KToast.Description class="text-ui text-muted-foreground">{d().description}</KToast.Description>
        </Show>
        <Show when={d().action}>
          {(action) => (
            <button
              type="button"
              data-slot="toast-action"
              class="mt-2 inline-flex h-7 w-fit cursor-pointer items-center rounded-md bg-card px-2.5 text-ui-sm font-medium shadow-raised transition-[box-shadow,background-color] duration-instant ease-out outline-none hover:bg-accent hover:shadow-raised-hover focus-visible:ring-2 focus-visible:ring-ring"
              onClick={(e) => {
                action().onClick(e);
                if (!e.defaultPrevented) dismiss(props.toastId);
              }}
            >
              {action().label}
            </button>
          )}
        </Show>
      </div>
      <KToast.CloseButton
        aria-label="Close"
        onClick={() => d().onDismiss?.()}
        class="absolute end-3 top-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-instant outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5!"
      >
        <XIcon />
      </KToast.CloseButton>
    </KToast>
  );
}

function show(data: ToastData): number {
  const [get, set] = createSignal<ToastData>(data);
  const id = toaster.show((p) => <ToastView toastId={p.toastId} data={get} />);
  setters.set(id, set);
  return id;
}

function dismiss(id?: number) {
  if (id === undefined) {
    toaster.clear();
    setters.clear();
    return;
  }
  toaster.dismiss(id);
  setters.delete(id);
}

/** Replace an open toast's content in place. */
function update(id: number, data: ToastMessage & ToastOptions) {
  const set = setters.get(id);
  if (set) set(normalize(data as ToastMessage, data));
}

function normalize(message: ToastMessage, options?: ToastOptions): ToastData {
  if (message && typeof message === "object" && "title" in (message as object)) {
    const m = message as { title: JSX.Element; description?: JSX.Element };
    return { ...options, title: m.title, description: m.description ?? options?.description };
  }
  return { ...options, title: message as JSX.Element };
}

type Toast = {
  (title: JSX.Element, options?: ToastOptions): number;
  success: (title: JSX.Element, options?: ToastOptions) => number;
  error: (title: JSX.Element, options?: ToastOptions) => number;
  warning: (title: JSX.Element, options?: ToastOptions) => number;
  info: (title: JSX.Element, options?: ToastOptions) => number;
  loading: (title: JSX.Element, options?: ToastOptions) => number;
  /** A loading toast that turns into success or error when the promise settles. Returns the promise. */
  promise: <T>(
    promise: Promise<T> | (() => Promise<T>),
    messages: { loading: ToastMessage; success: ToastMessage | ((value: T) => ToastMessage); error: ToastMessage | ((error: unknown) => ToastMessage) },
    options?: ToastOptions,
  ) => Promise<T>;
  update: typeof update;
  /** Closes one toast, or all of them without an id. */
  dismiss: typeof dismiss;
};

/** Show a toast from anywhere: `toast.success("Saved", { description: "All changes kept" })`. */
export const toast: Toast = Object.assign((title: JSX.Element, options?: ToastOptions) => show({ ...options, title }), {
  success: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "success" as const }),
  error: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "error" as const }),
  warning: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "warning" as const }),
  info: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "info" as const }),
  loading: (title: JSX.Element, options?: ToastOptions) => show({ ...options, title, type: "loading" as const }),
  promise: <T,>(
    promise: Promise<T> | (() => Promise<T>),
    messages: { loading: ToastMessage; success: ToastMessage | ((value: T) => ToastMessage); error: ToastMessage | ((error: unknown) => ToastMessage) },
    options?: ToastOptions,
  ) => {
    const id = show({ ...normalize(messages.loading, options), type: "loading" });
    const p = typeof promise === "function" ? promise() : promise;
    p.then(
      (value) => {
        const m = typeof messages.success === "function" ? (messages.success as (v: T) => ToastMessage)(value) : messages.success;
        setters.get(id)?.({ ...normalize(m, options), type: "success" });
        restartTimer(id, options?.duration);
      },
      (error) => {
        const m = typeof messages.error === "function" ? (messages.error as (e: unknown) => ToastMessage)(error) : messages.error;
        setters.get(id)?.({ ...normalize(m, options), type: "error" });
        restartTimer(id, options?.duration);
      },
    );
    return p;
  },
  update,
  dismiss,
});

// A finished promise toast was persistent while loading; close it after its duration.
function restartTimer(id: number, duration = 5000) {
  if (duration === Infinity) return;
  setTimeout(() => setters.has(id) && dismiss(id), duration);
}

/** Hook form: `const toast = useToast(); toast.success("Saved")`. */
export const useToast = () => toast;

export type ToasterProps = {
  /** Corner or edge the stack sits in. Default "bottom-right". */
  position?: ToastPosition;
  /** Default time on screen in ms. Default 5000. */
  duration?: number;
  /** Toasts visible at once; others wait. Default 3. */
  limit?: number;
  /** Name of the region for screen readers. Default "Notifications". */
  label?: string;
  /** Keys that move focus to the toasts. Default F8. */
  hotkey?: string[];
  class?: string;
};

// Only the first mounted Toaster renders the region, so a Toaster in each island or example is safe.
const [toasters, setToasters] = createSignal<symbol[]>([]);

/**
 * Render once, near the root of the app. Toasts sit in a corner, lifted above a bottom stack
 * (`--bottom-overlay-offset`) while one is showing. Extra Toasters stay empty until the first unmounts.
 */
export function Toaster(props: ToasterProps) {
  const me = Symbol();
  onSettled(() => {
    setToasters((t) => [...t, me]);
    return () => setToasters((t) => t.filter((x) => x !== me));
  });
  return (
    <Show when={toasters()[0] === me}>
      <ToastRegion {...props} />
    </Show>
  );
}

function ToastRegion(props: ToasterProps) {
  const pos = () => props.position ?? "bottom-right";
  const top = () => pos().startsWith("top");
  return (
    <KToast.Region
      duration={props.duration ?? 5000}
      limit={props.limit ?? 3}
      aria-label={props.label ?? "Notifications"}
      hotkey={props.hotkey ?? ["altKey", "KeyT"]}
      swipeDirection={pos().endsWith("left") ? "left" : "right"}
    >
      <KToast.List
        data-slot="toast-viewport"
        data-position={pos()}
        class={cn(
          "fixed z-60 m-0 flex w-[calc(100%-2rem)] list-none gap-2 p-0 outline-none sm:w-90",
          top() ? "top-4 flex-col sm:top-6" : "bottom-[calc(var(--bottom-overlay-offset,0px)+--spacing(4))] flex-col-reverse transition-[bottom] duration-standard ease-ash sm:bottom-[calc(var(--bottom-overlay-offset,0px)+--spacing(6))]",
          pos().endsWith("left") && "start-4 sm:start-6",
          pos().endsWith("right") && "end-4 sm:end-6",
          pos().endsWith("center") && "start-1/2 -translate-x-1/2",
          props.class,
        )}
      />
    </KToast.Region>
  );
}

/** Wrapper form: renders its children and the toaster. */
export function ToastProvider(props: ToasterProps & { children?: JSX.Element }) {
  return (
    <>
      {props.children}
      <Toaster {...props} />
    </>
  );
}
