import { useEffect, useState } from 'react';
import { CERT, drawCertificate, type CertInfo } from '../utils/certificate.ts';

/** ใบประกาศ วาดใหม่ทุกครั้งที่แก้ชื่อ แล้วส่งไฟล์ภาพล่าสุดกลับไปให้ปุ่มดาวน์โหลด */
export function CertificateCard({ info, onReady }: { info: CertInfo; onReady: (b: Blob) => void }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let gone = false, made = ''; const wait = setTimeout(() => { void drawCertificate(info).then(b => { if (gone) return; made = URL.createObjectURL(b); setUrl(made); onReady(b); }); }, 120);
    return () => { gone = true; clearTimeout(wait); if (made) setTimeout(() => URL.revokeObjectURL(made), 1500); };
  }, [info, onReady]);
  return url ? <img className="cert" src={url} width={CERT.w} height={CERT.h} alt={`ใบประกาศเกียรติคุณสายติ่ง ${info.name} ฉายา ${info.title} คะแนน ${info.score}`} /> : <div className="cert cert-wait" />;
}
