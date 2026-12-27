import { useLayoutEffect, useRef, useState } from 'react'
import { acaraHariTanggal, cleanAcara, cleanList, cleanPetugas, splitPakaian } from '../../lib/merge.js'

const LOGO_SRC = `${import.meta.env.BASE_URL}assets/kemenimipas.jpeg`

/** Pratinjau A4 (3 halaman) yang mengikuti layout template Word, di-scale agar muat kolom. */
export function DocumentPreview({ data }) {
  const frameRef = useRef(null)
  const pagesRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const frame = frameRef.current
    const pages = pagesRef.current
    if (!frame || !pages) return undefined

    const update = () => {
      const available = frame.clientWidth
      const naturalWidth = pages.scrollWidth || 794
      const naturalHeight = pages.scrollHeight || 1123
      const nextScale = available > 0 ? Math.min(1, available / naturalWidth) : 1
      setScale((current) => (Math.abs(current - nextScale) < 0.001 ? current : nextScale))
      setSize((current) => {
        const width = Math.round(naturalWidth * nextScale)
        const height = Math.round(naturalHeight * nextScale)
        if (Math.abs(current.width - width) < 1 && Math.abs(current.height - height) < 1) {
          return current
        }
        return { width, height }
      })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    observer.observe(pages)
    return () => observer.disconnect()
  }, [])

  const yth = cleanList(data.yth)
  const acara = cleanAcara(data.acara)
  const petugas = cleanPetugas(data.petugas)
  const pakaian = splitPakaian(data.pakaian)
  const kegiatan = data.kegiatan.trim()
  const kegiatanUpper = kegiatan.toUpperCase()
  const hal = data.hal.trim()
  const headerJudul = hal.replace(/\s*\n\s*/g, ' ')
  const nomor = data.nomor.trim()

  const eventRows = [
    ['Hari, tanggal', acaraHariTanggal(data)],
    ['Waktu', data.acara_waktu.trim()],
    ['Tempat', data.acara_tempat.trim()],
  ]
  pakaian.forEach((line, i) => {
    eventRows.push([i === 0 ? 'Pakaian' : '', line])
  })

  const headerLines = (label) => (
    <div className="lh2">
      <div>{label}</div>
      <div>Nota Dinas {headerJudul}</div>
      <div>Nomor&nbsp;&nbsp;: {nomor}</div>
      <div>Tanggal: {data.tanggal.trim()}</div>
    </div>
  )

  return (
    <div ref={frameRef} className="preview-frame w-full" style={{ height: size.height || undefined }}>
      <div
        ref={pagesRef}
        className="doc-pages preview-scale"
        style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}
      >
        {/* ------------------------------------------------------------ Halaman 1 */}
        <section className="page">
          <div className="lh">
            <div>
              KEMENTERIAN IMIGRASI DAN PEMASYARAKATAN REPUBLIK INDONESIA
              <br />
              DIREKTORAT JENDERAL PEMASYARAKATAN
            </div>
            <div>KANTOR WILAYAH JAWA TENGAH</div>
            <div>RUMAH TAHANAN NEGARA KELAS IIB KEBUMEN</div>
          </div>
          <div className="doc-title">NOTA DINAS</div>
          <div className="doc-nomor">Nomor: {nomor}</div>

          <div className="hdrblock">
            <div className="hrow">
              <span>Yth</span>
              <span>:</span>
              <div className="yth-list">
                {yth.map((item, i) => (
                  <div className="yth-item" key={i}>
                    {i + 1}. {item}
                  </div>
                ))}
              </div>
            </div>
            {[
              ['Dari', data.dari],
              ['Sifat', data.sifat],
              ['Hal', data.hal],
              ['Lampiran', data.lampiran],
              ['Tanggal', data.tanggal],
            ].map(([label, value]) => (
              <div className="hrow" key={label}>
                <span>{label}</span>
                <span>:</span>
                <span className="hval">{value.trim()}</span>
              </div>
            ))}
          </div>

          <div className="rule-thick" />

          <p className="body after">
            Menindaklanjuti surat {data.surat_dari.trim()} Nomor {data.surat_nomor.trim()} tanggal{' '}
            {data.surat_tanggal.trim()} Hal {data.surat_hal.trim()} di lingkungan Kementerian
            Imigrasi dan Pemasyarakatan, bersama ini agar Bapak/Ibu {data.peserta.trim()} Rutan
            Kelas IIB Kebumen untuk mengikuti kegiatan {kegiatan} yang akan dilaksanakan pada:
          </p>

          <div className="evs">
            {eventRows.map(([label, value], i) => (
              <div className="evrow" key={i}>
                <span>{label}</span>
                <span>{label ? `: ${value}` : value}</span>
              </div>
            ))}
          </div>

          <p className="body closing">
            Demikian kami sampaikan informasi tersebut untuk dilaksanakan dengan penuh tanggung
            jawab. Atas kehadiran Bapak/Ibu diucapkan terima kasih.
          </p>

          <div className="sig sig-page1">
            <div className="sig-left">{data.ttdAktif ? '${ttd_pengirim}' : ''}</div>
            <div className="sig-right">
              {data.ttdAktif ? (
                <img className="sig-logo" src={LOGO_SRC} alt="KEMENIMIPAS" />
              ) : (
                <div className="sig-logo-space" aria-hidden="true" />
              )}
              <div className="sig-nama">{data.ttd_nama.trim()}</div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------ Halaman 2 */}
        <section className="page">
          {headerLines('Lampiran I')}
          <div className="sp15" />
          <div className="ltitle">SUSUNAN ACARA UPACARA {kegiatanUpper}</div>
          <div className="ltitle">RUMAH TAHANAN NEGARA KELAS IIB KEBUMEN</div>
          <div className="sp15" />
          <div className="lintro">
            Upacara {kegiatan} di Lingkungan Rumah Tahanan Negara Kelas IIB Kebumen. Hari{' '}
            {data.acara_hari.trim()}, Tanggal {data.acara_tanggal.trim()} Dimulai.
          </div>
          <div className="acara">
            {acara.map((item, i) => (
              <div className="aitem" key={i}>
                {i + 1}. {item}
              </div>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------------ Halaman 3 */}
        <section className="page">
          {headerLines('Lampiran II')}
          <div className="sp10" />
          <div className="h3">SUSUNAN PETUGAS UPACARA {kegiatanUpper}</div>
          <div className="h3">DI LINGKUNGAN RUMAH TAHANAN NEGARA KELAS IIB KEBUMEN</div>
          <div className="sp10" />
          <table className="petugas">
            <colgroup>
              <col style={{ width: '0.85cm' }} />
              <col style={{ width: '7.40cm' }} />
              <col style={{ width: '0.75cm' }} />
              <col style={{ width: '8.48cm' }} />
            </colgroup>
            <tbody>
              {petugas.map((item, i) => (
                <tr key={i}>
                  <td className="pn">{i + 1}</td>
                  <td className="pj">{item.jabatan}</td>
                  <td className="pc">:</td>
                  <td className="pv">{item.nama}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="sig sig-lampiran">
            <div className="sig-left">{data.ttdAktif ? '${ttd_pengirim}' : ''}</div>
            <div className="sig-right">
              <div className="sig-jabatan">{data.ttd_jabatan.trim()}</div>
              {data.ttdAktif ? (
                <img className="sig-logo" src={LOGO_SRC} alt="KEMENIMIPAS" />
              ) : (
                <div className="sig-logo-space" aria-hidden="true" />
              )}
              <div className="sig-nama">{data.ttd_nama.trim()}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
