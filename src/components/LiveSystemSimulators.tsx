import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

type SimulatorTab = 'parking' | 'shadowlock' | 'kitchen';

interface ParkingSlot {
  id: string;
  type: 'Standard' | 'EV Charger';
  plate: string | null;
  hours: number;
}

const INITIAL_SLOTS: ParkingSlot[] = [
  { id: 'A1', type: 'Standard', plate: 'MP-04-CR-1024', hours: 2 },
  { id: 'A2', type: 'Standard', plate: null, hours: 0 },
  { id: 'A3', type: 'Standard', plate: null, hours: 0 },
  { id: 'EV-1', type: 'EV Charger', plate: 'DL-01-EV-8809', hours: 1 },
  { id: 'EV-2', type: 'EV Charger', plate: null, hours: 0 },
  { id: 'A4', type: 'Standard', plate: null, hours: 0 },
];

interface KitchenItem {
  id: string;
  name: string;
  price: number;
}

const MENU_ITEMS: KitchenItem[] = [
  { id: 'paneer-wrap', name: 'Smoked Paneer Wrap', price: 180 },
  { id: 'bowl', name: 'Herb Rice & Dal Bowl', price: 240 },
  { id: 'cold-coffee', name: 'Classic Cold Coffee', price: 120 },
  { id: 'brownie', name: 'Warm Walnut Brownie', price: 140 },
];

const ORDER_STAGES = ['Queued', 'Preparing', 'Packed', 'Dispatched'] as const;

export function LiveSystemSimulators() {
  const [activeTab, setActiveTab] = useState<SimulatorTab>('parking');

  // 1. Smart Parking & EV Charging Simulator state
  const [slots, setSlots] = useState<ParkingSlot[]>(INITIAL_SLOTS);
  const [plateInput, setPlateInput] = useState('MH-12-PY-2026');
  const [vehicleType, setVehicleType] = useState<'Standard' | 'EV Charger'>('EV Charger');
  const [parkingMessage, setParkingMessage] = useState(
    'Ready: Select Standard or EV Charger and park a vehicle.',
  );

  // 2. ShadowLock Password & Vault Checker state
  const [siteInput, setSiteInput] = useState('github.com');
  const [passwordInput, setPasswordInput] = useState('Krishna@2026!');
  const [vaultEntries, setVaultEntries] = useState<
    { site: string; strength: string; masked: string }[]
  >([{ site: 'python.org', strength: 'Strong (5/5)', masked: '••••••••••26' }]);

  // 3. Cloud Kitchen Billing state
  const [cart, setCart] = useState<Record<string, number>>({
    'paneer-wrap': 1,
    'cold-coffee': 2,
  });
  const [applyDiscount, setApplyDiscount] = useState(true);
  const [stageIndex, setStageIndex] = useState(1);

  const handleParkVehicle = () => {
    const plate = plateInput.trim().toUpperCase();
    if (!plate) {
      setParkingMessage('Error: Enter a valid vehicle plate number before check-in.');
      return;
    }
    if (slots.some((s) => s.plate === plate)) {
      setParkingMessage(`Rejected: ${plate} is already parked inside the facility.`);
      return;
    }
    const openSlot = slots.find((s) => s.type === vehicleType && s.plate === null);
    if (!openSlot) {
      setParkingMessage(`Full: All ${vehicleType} slots are currently occupied.`);
      return;
    }
    setSlots((prev) =>
      prev.map((s) => (s.id === openSlot.id ? { ...s, plate, hours: 1 } : s)),
    );
    setParkingMessage(`Checked in ${plate} at slot ${openSlot.id} (${vehicleType}).`);
    setPlateInput('');
  };

  const handleCheckoutSlot = (slotId: string) => {
    const target = slots.find((s) => s.id === slotId);
    if (!target || !target.plate) return;
    const rate = target.type === 'EV Charger' ? 90 : 40;
    const bill = target.hours * rate;
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, plate: null, hours: 0 } : s)),
    );
    setParkingMessage(
      `Checked out ${target.plate} from ${target.id} · ${target.hours}h × ₹${rate} = ₹${bill} billed.`,
    );
  };

  const passwordChecks = useMemo(() => {
    return [
      { label: 'Minimum 10 characters', pass: passwordInput.length >= 10 },
      { label: 'Uppercase letter (A–Z)', pass: /[A-Z]/.test(passwordInput) },
      { label: 'Lowercase letter (a–z)', pass: /[a-z]/.test(passwordInput) },
      { label: 'Numeric digit (0–9)', pass: /\d/.test(passwordInput) },
      { label: 'Special symbol (!@#$...)', pass: /[^A-Za-z0-9]/.test(passwordInput) },
    ];
  }, [passwordInput]);

  const passedCount = passwordChecks.filter((c) => c.pass).length;
  const strengthLabel =
    passedCount >= 5 ? 'Strong' : passedCount >= 3 ? 'Moderate' : 'Weak';

  const handleSaveVaultEntry = () => {
    const site = siteInput.trim();
    if (!site || passedCount < 3) return;
    const tail = passwordInput.slice(-2);
    const masked = `${'•'.repeat(Math.max(4, passwordInput.length - 2))}${tail}`;
    setVaultEntries((prev) => [
      { site, strength: `${strengthLabel} (${passedCount}/5)`, masked },
      ...prev.slice(0, 4),
    ]);
    setSiteInput('');
  };

  const kitchenSummary = useMemo(() => {
    const subtotal = MENU_ITEMS.reduce(
      (sum, item) => sum + item.price * (cart[item.id] ?? 0),
      0,
    );
    const discount = applyDiscount ? Math.round(subtotal * 0.1) : 0;
    const taxable = subtotal - discount;
    const gst = Math.round(taxable * 0.05);
    const total = taxable + gst;
    return { subtotal, discount, gst, total };
  }, [cart, applyDiscount]);

  return (
    <section id="simulators" className="border-t border-[#E5E5DF] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#2563EB] mb-2">
              Live Real-World Demos · Interactive Sandboxes
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#141517] [text-wrap:balance]">
              Try three real-world systems live.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EFEFE9] w-fit">
            {(
              [
                { id: 'parking', label: 'EV Parking' },
                { id: 'shadowlock', label: 'ShadowLock Vault' },
                { id: 'kitchen', label: 'Cloud Kitchen' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#141517] shadow-sm'
                    : 'text-[#52565E] hover:text-[#141517]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeTab === 'parking' && (
          <div className="rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#ECECE7]">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#141517]">
                  Smart Parking &amp; EV Charging Bay Manager
                </h3>
                <p className="text-sm text-[#52565E] mt-1">
                  Simulates bay allocation, duplicate plate prevention, and hourly EV/Standard billing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSlots(INITIAL_SLOTS);
                  setParkingMessage('Reset: Parking facility restored to initial state.');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52565E] hover:text-[#141517] self-start lg:self-auto"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset bays
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <label
                    htmlFor="plate-input"
                    className="block text-xs font-semibold text-[#6B707A] mb-1.5"
                  >
                    Vehicle Registration Plate
                  </label>
                  <input
                    id="plate-input"
                    type="text"
                    value={plateInput}
                    onChange={(e) => setPlateInput(e.target.value)}
                    placeholder="e.g. MP-04-EV-2026"
                    className="w-full rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3.5 py-2.5 font-mono text-sm text-[#141517] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#6B707A] mb-1.5">
                    Bay Type
                  </span>
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#EFEFE9]">
                    {(['Standard', 'EV Charger'] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setVehicleType(kind)}
                        className={`rounded-md py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                          vehicleType === kind
                            ? 'bg-white text-[#141517] shadow-sm'
                            : 'text-[#52565E] hover:text-[#141517]'
                        }`}
                      >
                        {kind}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleParkVehicle}
                  className="w-full rounded-lg bg-[#141517] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2563EB] transition-colors"
                >
                  Check In Vehicle
                </button>

                <div className="rounded-lg bg-[#111315] px-4 py-3 font-mono text-xs text-[#E5E7EB]">
                  {parkingMessage}
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {slots.map((slot) => {
                  const occupied = slot.plate !== null;
                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-col justify-between rounded-lg border p-4 ${
                        occupied
                          ? 'border-[#141517] bg-[#F8F8F5]'
                          : 'border-[#E5E5DF] bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs font-mono text-[#6B707A] mb-2">
                          <span>{slot.id}</span>
                          <span>{slot.type}</span>
                        </div>
                        <p className="font-mono text-sm font-semibold text-[#141517] truncate">
                          {slot.plate ?? 'Available'}
                        </p>
                        <p className="text-xs text-[#52565E] mt-1 tabular-nums">
                          {occupied
                            ? `Parked · ${slot.hours} hr (${slot.type === 'EV Charger' ? '₹90/hr' : '₹40/hr'})`
                            : slot.type === 'EV Charger'
                              ? 'Rate: ₹90/hr'
                              : 'Rate: ₹40/hr'}
                        </p>
                      </div>

                      {occupied && (
                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSlots((prev) =>
                                prev.map((s) =>
                                  s.id === slot.id ? { ...s, hours: s.hours + 1 } : s,
                                ),
                              )
                            }
                            className="rounded border border-[#DCDCD5] bg-white px-2.5 py-1 text-xs font-medium text-[#141517] hover:border-[#141517]"
                          >
                            +1h
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCheckoutSlot(slot.id)}
                            className="flex-1 rounded bg-[#141517] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#2563EB] transition-colors"
                          >
                            Check Out
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'shadowlock' && (
          <div className="rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8">
            <div className="pb-6 border-b border-[#ECECE7]">
              <h3 className="font-display text-xl font-semibold text-[#141517]">
                ShadowLock Credentials &amp; Regex Strength Audit
              </h3>
              <p className="text-sm text-[#52565E] mt-1">
                Tests password rules in real time using Regex validation before allowing local vault storage.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <label
                    htmlFor="vault-site"
                    className="block text-xs font-semibold text-[#6B707A] mb-1.5"
                  >
                    Service / App Name
                  </label>
                  <input
                    id="vault-site"
                    type="text"
                    value={siteInput}
                    onChange={(e) => setSiteInput(e.target.value)}
                    placeholder="e.g. github.com"
                    className="w-full rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3.5 py-2.5 text-sm text-[#141517] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="vault-password"
                    className="block text-xs font-semibold text-[#6B707A] mb-1.5"
                  >
                    Password to Audit
                  </label>
                  <input
                    id="vault-password"
                    type="text"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    className="w-full rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3.5 py-2.5 font-mono text-sm text-[#141517] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="space-y-2 rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] p-4">
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="text-[#52565E]">Strength Assessment</span>
                    <span className="font-mono tabular-nums text-[#141517]">
                      {strengthLabel} · {passedCount}/5 rules passed
                    </span>
                  </div>
                  {passwordChecks.map((rule) => (
                    <div
                      key={rule.label}
                      className="flex items-center gap-2 text-xs text-[#141517]"
                    >
                      {rule.pass ? (
                        <CheckCircle2
                          className="h-4 w-4 text-emerald-700 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 text-[#9CA3AF] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span className={rule.pass ? 'text-[#141517]' : 'text-[#6B707A]'}>
                        {rule.label}
                      </span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={!siteInput.trim() || passedCount < 3}
                  onClick={handleSaveVaultEntry}
                  className="w-full rounded-lg bg-[#141517] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#2563EB] disabled:opacity-40 transition-colors"
                >
                  Save to Session Vault (Requires Moderate+)
                </button>
              </div>

              <div className="lg:col-span-6">
                <p className="text-xs font-semibold text-[#6B707A] mb-3">
                  Masked Vault Ledger (Session Preview)
                </p>
                <div className="divide-y divide-[#ECECE7] rounded-lg border border-[#E5E5DF]">
                  {vaultEntries.map((entry, idx) => (
                    <div
                      key={`${entry.site}-${idx}`}
                      className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#141517]">{entry.site}</p>
                        <p className="text-xs text-[#6B707A]">{entry.strength}</p>
                      </div>
                      <span className="font-mono text-xs text-[#52565E]">
                        {entry.masked}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'kitchen' && (
          <div className="rounded-xl border border-[#E5E5DF] bg-white p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#ECECE7]">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#141517]">
                  Cloud Kitchen Order &amp; Tax Billing
                </h3>
                <p className="text-sm text-[#52565E] mt-1">
                  Adjust menu quantities, toggle promo discount, and advance kitchen dispatch stages.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#2563EB]">
                  Stage: {ORDER_STAGES[stageIndex]}
                </span>
                <button
                  type="button"
                  onClick={() => setStageIndex((s) => (s + 1) % ORDER_STAGES.length)}
                  className="rounded-lg border border-[#DCDCD5] bg-[#F8F8F5] px-3 py-1.5 text-xs font-medium text-[#141517] hover:border-[#141517]"
                >
                  Advance Stage
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
              <div className="lg:col-span-7 divide-y divide-[#ECECE7] rounded-lg border border-[#E5E5DF]">
                {MENU_ITEMS.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 px-4 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-[#141517]">{item.name}</p>
                        <p className="font-mono text-xs tabular-nums text-[#6B707A]">
                          ₹{item.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({
                              ...prev,
                              [item.id]: Math.max(0, (prev[item.id] ?? 0) - 1),
                            }))
                          }
                          aria-label={`Remove ${item.name}`}
                          className="h-8 w-8 rounded border border-[#DCDCD5] text-sm font-medium text-[#141517] hover:bg-[#F3F3EE]"
                        >
                          -
                        </button>
                        <span className="w-6 text-center font-mono text-sm tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => ({
                              ...prev,
                              [item.id]: (prev[item.id] ?? 0) + 1,
                            }))
                          }
                          aria-label={`Add ${item.name}`}
                          className="h-8 w-8 rounded border border-[#DCDCD5] text-sm font-medium text-[#141517] hover:bg-[#F3F3EE]"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="lg:col-span-5 flex flex-col justify-between rounded-lg border border-[#E5E5DF] bg-[#F8F8F5] p-5">
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[#52565E]">Subtotal</span>
                    <span className="font-mono tabular-nums text-[#141517]">
                      ₹{kitchenSummary.subtotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setApplyDiscount((d) => !d)}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      {applyDiscount ? 'Remove 10% Student Discount' : 'Apply 10% Student Discount'}
                    </button>
                    <span className="font-mono tabular-nums text-[#141517]">
                      -₹{kitchenSummary.discount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#52565E]">GST (5%)</span>
                    <span className="font-mono tabular-nums text-[#141517]">
                      ₹{kitchenSummary.gst}
                    </span>
                  </div>
                  <div className="border-t border-[#DCDCD5] pt-3 flex items-center justify-between font-semibold text-base">
                    <span>Net Payable</span>
                    <span className="font-mono tabular-nums text-[#141517]">
                      ₹{kitchenSummary.total}
                    </span>
                  </div>
                </div>

                <p className="mt-6 text-xs text-[#6B707A]">
                  Order Pipeline: {ORDER_STAGES.map((s, idx) => (idx === stageIndex ? `[${s}]` : s)).join(' → ')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
