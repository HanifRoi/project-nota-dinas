import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { ActionFeedbackModal } from '../components/common/ActionFeedbackModal.jsx'
import { ReferenceIcon } from '../components/common/ReferenceIcon.jsx'
import { DynamicListEditor } from '../components/create/DynamicListEditor.jsx'
import { FormCard } from '../components/create/FormCard.jsx'
import { PetugasEditor } from '../components/create/PetugasEditor.jsx'
import { SignatureSection } from '../components/create/SignatureSection.jsx'
import { TextAreaField } from '../components/create/fields/TextAreaField.jsx'
import { SelectField } from '../components/create/fields/SelectField.jsx'
import { TextField } from '../components/create/fields/TextField.jsx'
import { DocumentPreview } from '../components/preview/DocumentPreview.jsx'
import { useDocuments } from '../hooks/useDocuments.js'
import { useNotaDinasForm } from '../hooks/useNotaDinasForm.js'
import { SIFAT_OPTIONS } from '../lib/validateNotaDinas.js'

const actionButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors disabled:cursor-default disabled:opacity-60'

const highlightedActionButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition-colors disabled:cursor-default disabled:opacity-60'

function CreateNotaDinasForm({ docId, document }) {
  const form = useNotaDinasForm(docId, document)
  const { data } = form

  const handleReset = () => {
    if (window.confirm('Kembalikan semua isian ke contoh awal?')) {
      form.resetToDefault()
    }
  }

  return (
    <section>
      <header className="no-print flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h1 className="text-3xl leading-9 font-semibold text-gray-950">
            Buat Surat Dinas Baru
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-700">
            Lengkapi detail di bawah ini untuk membuat nota dinas, lalu unduh Word atau cetak PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className={`${actionButtonClass} border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50`}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Muat contoh
          </button>
          <button
            type="button"
            onClick={form.handleSaveDraft}
            disabled={form.busy}
            className={`${highlightedActionButtonClass} bg-[#df8718] hover:bg-[#c97612]`}
          >
            <ReferenceIcon className="size-4" name="draft" />
            Simpan Draft
          </button>
          <button
            type="button"
            onClick={form.handleDownload}
            disabled={form.busy}
            className={`${highlightedActionButtonClass} bg-[#06213e] hover:bg-[#0b3158]`}
          >
            <ReferenceIcon className="size-4" name="download" />
            {form.busy ? 'Menyiapkan…' : 'Unduh Word (.docx)'}
          </button>
          <button
            type="button"
            onClick={form.handlePrint}
            disabled={form.busy}
            className={`${highlightedActionButtonClass} bg-[#108461] hover:bg-[#0b7052]`}
          >
            <ReferenceIcon className="size-4" name="print" />
            Cetak / Simpan PDF
          </button>
        </div>
      </header>

      {document?.correctionOfId && (
        <aside className="no-print mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">Draft surat koreksi</p>
          <p className="mt-1 leading-5">
            Surat ini dibuat sebagai pengganti dari {document.correctionOfNumber || document.correctionOfId}.
            Alasan: {document.correctionReason}
          </p>
          <p className="mt-1 text-xs leading-5">
            Surat asli tetap tersimpan dan tidak diubah. Tentukan nomor surat baru dan pastikan isi surat secara jelas merujuk pada surat yang dikoreksi. Setelah diterbitkan, status surat asli akan diperbarui di Riwayat.
          </p>
        </aside>
      )}

      <div className="create-layout mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <div className="no-print flex flex-col gap-5">
          <FormCard title="Identitas Surat">
            <TextField
              label="Nomor Nota Dinas"
              value={data.nomor}
              onChange={(value) => form.patch('nomor', value)}
            />
            <TextField
              label="Dari"
              value={data.dari}
              onChange={(value) => form.patch('dari', value)}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Sifat"
                value={data.sifat}
                options={SIFAT_OPTIONS}
                onChange={(value) => form.patch('sifat', value)}
              />
              <TextField
                label="Lampiran"
                value={data.lampiran}
                onChange={(value) => form.patch('lampiran', value)}
              />
            </div>
            <TextField
              label="Hal"
              value={data.hal}
              onChange={(value) => form.patch('hal', value)}
              hint="Dipakai juga sebagai judul pada header Lampiran I & II."
            />
            <TextField
              label="Tanggal"
              value={data.tanggal}
              onChange={(value) => form.patch('tanggal', value)}
            />
          </FormCard>

          <FormCard title="Yth (Tujuan)">
            <DynamicListEditor
              items={data.yth}
              onChange={(index, value) => form.setListItem('yth', index, value)}
              onAdd={() => form.addListItem('yth')}
              onMove={(index, direction) => form.moveListItem('yth', index, direction)}
              onRemove={(index) => form.removeListItem('yth', index)}
              addLabel="Tambah tujuan"
              placeholder="Nama / jabatan tujuan"
            />
          </FormCard>

          <FormCard title="Isi Surat">
            <TextAreaField
              label="Surat yang ditindaklanjuti (dari)"
              value={data.surat_dari}
              rows={2}
              onChange={(value) => form.patch('surat_dari', value)}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Nomor Surat"
                value={data.surat_nomor}
                onChange={(value) => form.patch('surat_nomor', value)}
              />
              <TextField
                label="Tanggal Surat"
                value={data.surat_tanggal}
                onChange={(value) => form.patch('surat_tanggal', value)}
              />
            </div>
            <TextAreaField
              label="Hal Surat"
              value={data.surat_hal}
              rows={2}
              onChange={(value) => form.patch('surat_hal', value)}
            />
            <TextField
              label="Peserta"
              value={data.peserta}
              onChange={(value) => form.patch('peserta', value)}
              hint='Tampil sebagai "Bapak/Ibu {Peserta} Rutan Kelas IIB Kebumen".'
            />
            <TextField
              label="Nama Kegiatan"
              value={data.kegiatan}
              onChange={(value) => form.patch('kegiatan', value)}
              hint='Ditulis tanpa awalan "Upacara", contoh: "Peringatan Hari Pahlawan".'
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Hari"
                value={data.acara_hari}
                onChange={(value) => form.patch('acara_hari', value)}
              />
              <TextField
                label="Tanggal Kegiatan"
                value={data.acara_tanggal}
                onChange={(value) => form.patch('acara_tanggal', value)}
              />
            </div>
            <TextField
              label="Waktu"
              value={data.acara_waktu}
              onChange={(value) => form.patch('acara_waktu', value)}
            />
            <TextField
              label="Tempat"
              value={data.acara_tempat}
              onChange={(value) => form.patch('acara_tempat', value)}
            />
            <TextAreaField
              label="Pakaian"
              value={data.pakaian}
              rows={3}
              onChange={(value) => form.patch('pakaian', value)}
              hint="Satu baris per jenis pakaian; baris pertama tampil di baris 'Pakaian'."
            />
          </FormCard>

          <FormCard title="Susunan Acara (Lampiran I)">
            <DynamicListEditor
              items={data.acara}
              multiline
              onChange={(index, value) => form.setListItem('acara', index, value)}
              onAdd={() => form.addListItem('acara')}
              onMove={(index, direction) => form.moveListItem('acara', index, direction)}
              onRemove={(index) => form.removeListItem('acara', index)}
              addLabel="Tambah acara"
              placeholder="Nama acara; baris baru = sub-baris (mis. keterangan)"
            />
          </FormCard>

          <FormCard
            title="Susunan Petugas (Lampiran II)"
            note="Label jabatan tetap; isi nama petugas (boleh lebih dari satu, satu nama per baris)."
          >
            <PetugasEditor petugas={data.petugas} onChange={form.setPetugas} />
          </FormCard>

          <SignatureSection
            active={data.ttdAktif}
            onToggle={(value) => form.patch('ttdAktif', value)}
            jabatan={data.ttd_jabatan}
            nama={data.ttd_nama}
            onJabatanChange={(value) => form.patch('ttd_jabatan', value)}
            onNamaChange={(value) => form.patch('ttd_nama', value)}
          />

          <p className="no-print px-1 text-[11px] leading-4 text-zinc-500">
            Isian tersimpan otomatis sebagai draft di perangkat ini.
          </p>
        </div>

        <aside className="preview-pane xl:sticky xl:top-8 xl:max-h-[calc(100vh-4rem)] xl:self-start xl:overflow-y-auto">
          <div className="preview-card rounded-3xl bg-white p-4">
            <div className="no-print mb-3 flex flex-col gap-1 px-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base leading-6 font-semibold text-gray-950">
                  Pratinjau Dokumen
                </h2>
                <span className="text-[11px] text-zinc-500">3 halaman A4</span>
              </div>
              <p className="text-[11px] leading-4 text-zinc-500">
                Simpan PDF: pilih <em>Save as PDF</em> → Margin <em>None</em> → matikan{' '}
                <em>Headers and footers</em>.
              </p>
            </div>
            <div className="preview-stage rounded-2xl bg-neutral-100 p-3">
              <DocumentPreview data={data} />
            </div>
          </div>
        </aside>
      </div>
      <ActionFeedbackModal feedback={form.feedback} onClose={form.closeFeedback} />
    </section>
  )
}

function LoadedCreateNotaDinas({ docId, document }) {
  const [wasIssued] = useState(
    () => Boolean(document && document.status !== 'Draft'),
  )

  if (wasIssued) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
        <h1 className="text-xl font-semibold text-amber-950">Surat terbit tidak dapat diedit</h1>
        <p className="mt-2 text-sm leading-6 text-amber-900">
          Arsip surat yang sudah diterbitkan bersifat tetap. Buka Riwayat dan pilih
          {' '}<strong>Buat Koreksi</strong> untuk membuat draft pengganti yang tertaut ke surat ini.
        </p>
      </section>
    )
  }

  return <CreateNotaDinasForm key={docId ?? 'new'} docId={docId} document={document} />
}

export function CreateNotaDinasPage() {
  const [searchParams] = useSearchParams()
  const docId = searchParams.get('doc')
  const { documents, loading, error } = useDocuments()

  if (loading) {
    return <p className="rounded-xl bg-white p-5 text-sm text-zinc-600">Memuat dokumen…</p>
  }
  if (error) {
    return (
      <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        Gagal memuat dokumen: {error}
      </p>
    )
  }

  const document = docId ? documents.find((item) => item.id === docId) : null
  if (docId && !document) {
    return (
      <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        Dokumen tidak ditemukan atau kamu tidak memiliki akses.
      </p>
    )
  }

  const sourceDocument = document
    ? {
        ...document,
        correctionOfNumber: documents.find((item) => item.id === document.correctionOfId)?.nomor,
      }
    : null

  return (
    <LoadedCreateNotaDinas
      key={docId ?? 'new'}
      docId={docId}
      document={sourceDocument}
    />
  )
}
