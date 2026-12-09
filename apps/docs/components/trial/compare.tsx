import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";
import { Button } from "@solid-ashlar/ui/components/button";
import { Switch as KSwitch } from "@solid-ashlar/ui/components/switch";
import { Select as KSelect, SelectContent as KSelectContent, SelectTrigger as KSelectTrigger, SelectValue as KSelectValue } from "@solid-ashlar/ui/components/select";
import { Dialog as KDialog, DialogContent as KDialogContent, DialogDescription as KDialogDescription, DialogTitle as KDialogTitle, DialogTrigger as KDialogTrigger } from "@solid-ashlar/ui/components/dialog";
import { Switch as USwitch } from "@solid-ashlar/ui/trial/ui-sdk/switch";
import { Select as USelect } from "@solid-ashlar/ui/trial/ui-sdk/select";
import { Dialog as UDialog, DialogContent as UDialogContent, DialogDescription as UDialogDescription, DialogTitle as UDialogTitle, DialogTrigger as UDialogTrigger } from "@solid-ashlar/ui/trial/ui-sdk/dialog";

const SYMBOLS = ["ES", "NQ", "CL", "GC", "6E", "ZN"];

function Row(props: { title: string; kobalte: JSX.Element; uisdk: JSX.Element }) {
  return (
    <section class="grid gap-3 border-b border-border py-6 sm:grid-cols-[10rem_1fr_1fr]">
      <h2 class="text-ui font-medium">{props.title}</h2>
      <div data-impl="kobalte" class="flex min-h-10 items-start gap-3">{props.kobalte}</div>
      <div data-impl="uisdk" class="flex min-h-10 items-start gap-3">{props.uisdk}</div>
    </section>
  );
}

export function Compare() {
  const [k, setK] = createSignal(true);
  const [u, setU] = createSignal(true);
  const [ks, setKs] = createSignal("ES");
  const [us, setUs] = createSignal("ES");
  return (
    <div class="flex flex-col">
      <div class="grid gap-3 pb-2 text-ui-sm text-muted-foreground sm:grid-cols-[10rem_1fr_1fr]">
        <span />
        <span>Kobalte (current)</span>
        <span>UI SDK (trial)</span>
      </div>
      <Row
        title="Switch"
        kobalte={<KSwitch checked={k()} onChange={setK} label="Hide closed trades" description={k() ? "On" : "Off"} />}
        uisdk={<USwitch checked={u()} onChange={setU} label="Hide closed trades" description={u() ? "On" : "Off"} />}
      />
      <Row
        title="Select"
        kobalte={
          <div class="w-48">
            <KSelect options={SYMBOLS} value={ks()} onChange={(v: string | null) => v && setKs(v)} aria-label="Symbol">
              <KSelectTrigger><KSelectValue /></KSelectTrigger>
              <KSelectContent />
            </KSelect>
          </div>
        }
        uisdk={
          <div class="w-48">
            <USelect options={SYMBOLS} value={us()} onChange={setUs} aria-label="Symbol" />
          </div>
        }
      />
      <Row
        title="Dialog"
        kobalte={
          <KDialog>
            <KDialogTrigger as={Button} variant="outline">Close position</KDialogTrigger>
            <KDialogContent>
              <KDialogTitle>Close ES position?</KDialogTitle>
              <KDialogDescription>2 contracts at market. This can't be undone.</KDialogDescription>
            </KDialogContent>
          </KDialog>
        }
        uisdk={
          <UDialog>
            <UDialogTrigger class="inline-flex h-8 items-center rounded-lg px-3 text-ui font-medium shadow-raised hover:shadow-raised-hover">Close position</UDialogTrigger>
            <UDialogContent>
              <UDialogTitle>Close ES position?</UDialogTitle>
              <UDialogDescription>2 contracts at market. This can't be undone.</UDialogDescription>
            </UDialogContent>
          </UDialog>
        }
      />
    </div>
  );
}
