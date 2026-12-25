import { FormCard } from './FormCard.jsx'
import { TextField } from './fields/TextField.jsx'

export function SignatureSection({
  active,
  onToggle,
  jabatan,
  nama,
  onJabatanChange,
  onNamaChange,
}) {
  return (
    <FormCard title="Tanda Tangan">
      <label className="flex cursor-pointer items-start gap-3 select-none">
        <input
          type="checkbox"
          checked={active}
          onChange={(event) => onToggle(event.target.checked)}
          className="mt-0.5 size-4 accent-slate-700"
        />
        <span className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-gray-950">Tampilkan blok tanda tangan</span>
          <span className="text-[11px] leading-4 text-zinc-500">
            Memuat teks <code className="rounded bg-slate-100 px-1 py-0.5">{'${ttd_pengirim}'}</code>{' '}
            (diisi sistem e-sign), logo KEMENIMIPAS, dan nama penanda tangan pada halaman 1 serta
            Lampiran II. Jabatan penanda tangan tampil pada blok tanda tangan Lampiran II.
          </span>
        </span>
      </label>

      {active && (
        <div className="mt-1 flex flex-col gap-3 border-t border-dashed border-zinc-200 pt-3">
          <TextField
            label="Jabatan penanda tangan"
            value={jabatan}
            onChange={onJabatanChange}
            placeholder="Contoh: Kepala Rutan"
          />
          <TextField
            label="Nama penanda tangan"
            value={nama}
            onChange={onNamaChange}
            placeholder="Nama lengkap"
          />
        </div>
      )}
    </FormCard>
  )
}
