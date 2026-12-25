import { createReport } from 'docx-templates'
import JSZip from 'jszip'
import { PETUGAS_LABELS } from './defaults.js'

export function cleanList(items) {
  return items.map((s) => s.trim()).filter(Boolean)
}

/** Petugas: jabatan satu baris; nama multi-baris dipertahankan. */
export function cleanPetugas(items) {
  return (Array.isArray(items) ? items : []).map((item, index) => {
    if (typeof item === 'string') {
      return { jabatan: PETUGAS_LABELS[index] ?? '', nama: item.trim() }
    }
    const jabatan = typeof item?.jabatan === 'string' ? item.jabatan : ''
    const nama = typeof item?.nama === 'string' ? item.nama : ''
    return {
      jabatan: jabatan.replace(/\s*\n\s*/g, ' ').trim(),
      nama: nama.trim(),
    }
  })
}

/** Item acara: multi-baris dipertahankan; tiap baris dirapikan. */
export function cleanAcara(items) {
  return items
    .map((item) =>
      item
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .join('\n'),
    )
    .filter(Boolean)
}

/** Pakaian: satu baris = satu jenis; baris pertama untuk baris "Pakaian". */
export function splitPakaian(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

export function acaraHariTanggal(d) {
  const hari = d.acara_hari.trim()
  const tanggal = d.acara_tanggal.trim()
  return [hari, tanggal].filter(Boolean).join(', ')
}

/** Data yang dikonsumsi placeholder +++...+++ di template DOCX. */
export function toMergeData(d) {
  const pakaian = splitPakaian(d.pakaian)
  const kegiatan = d.kegiatan.trim()
  const data = {
    nomor: d.nomor.trim(),
    header_judul: d.hal.trim().replace(/\s*\n\s*/g, ' '),
    yth: cleanList(d.yth),
    dari: d.dari.trim(),
    sifat: d.sifat.trim(),
    hal: d.hal.trim(),
    lampiran: d.lampiran.trim(),
    tanggal: d.tanggal.trim(),
    surat_dari: d.surat_dari.trim(),
    surat_nomor: d.surat_nomor.trim(),
    surat_tanggal: d.surat_tanggal.trim(),
    surat_hal: d.surat_hal.trim(),
    peserta: d.peserta.trim(),
    kegiatan,
    kegiatan_upper: kegiatan.toUpperCase(),
    acara_hari: d.acara_hari.trim(),
    acara_tanggal: d.acara_tanggal.trim(),
    acara_hari_tanggal: acaraHariTanggal(d),
    acara_waktu: d.acara_waktu.trim(),
    acara_tempat: d.acara_tempat.trim(),
    pakaian_utama: pakaian[0] ?? '',
    pakaian_lain: pakaian.slice(1),
    acara: cleanAcara(d.acara),
    petugas: cleanPetugas(d.petugas),
    ttd_jabatan: d.ttd_jabatan.trim(),
    ttd_nama: d.ttd_nama.trim(),
  }
  return data
}

function escapeXml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function suggestFilename(d) {
  const raw = `Nota Dinas - ${d.hal.trim() || d.nomor.trim() || 'tanpa judul'}`
  return raw
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90)
}

/**
 * Isi template DOCX lalu kembalikan file .docx sebagai byte.
 * Header Lampiran I/II tidak diproses docx-templates, jadi placeholder-nya
 * diganti manual lewat JSZip (judul ikut "Hal", nomor ikut "Nomor").
 */
export async function generateDocx(d) {
  const templateName = d.ttdAktif ? 'nodin_ttd.docx' : 'nodin_tanpa_ttd.docx'
  const url = `${import.meta.env.BASE_URL}templates/${templateName}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Gagal memuat template (${res.status})`)
  const template = new Uint8Array(await res.arrayBuffer())

  const data = toMergeData(d)
  const merged = await createReport({
    template,
    data,
    cmdDelimiter: ['+++', '+++'],
    processLineBreaks: true,
  })

  const zip = await JSZip.loadAsync(merged)

  const headerJudul = escapeXml(String(data.header_judul ?? ''))
  const nomor = escapeXml(String(data.nomor ?? ''))
  const tanggal = escapeXml(String(data.tanggal ?? ''))
  const headerNames = Object.keys(zip.files).filter((name) => /^word\/header\d*\.xml$/.test(name))
  for (const name of headerNames) {
    const file = zip.file(name)
    if (!file) continue
    let xml = await file.async('string')
    xml = xml
      .replaceAll('+++header_judul+++', headerJudul)
      .replaceAll('+++nomor+++', nomor)
      .replaceAll('+++tanggal+++', tanggal)
    zip.file(name, xml)
  }

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}

export function downloadBytes(bytes, filename, mime) {
  const blob = new Blob([bytes], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}
