import pg from 'pg';
import XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

interface ImageAnchor {
  row: number;
  imagePath: string;
  mime: string;
}

async function extractImagesFromExcel(filePath: string): Promise<Map<number, { data: Buffer; mime: string }>> {
  const JSZip = (await import('jszip')).default;
  const fileData = fs.readFileSync(filePath);
  const zip = await JSZip.loadAsync(fileData);

  const drawingRelsContent = await zip.files['xl/drawings/_rels/drawing1.xml.rels'].async('string');
  const relMap: Record<string, string> = {};
  const relRegex = /Id="(rId\d+)"[^>]*Target="([^"]+)"/g;
  let m;
  while ((m = relRegex.exec(drawingRelsContent)) !== null) {
    relMap[m[1]] = m[2].replace('../', 'xl/');
  }

  const drawingXml = await zip.files['xl/drawings/drawing1.xml'].async('string');
  const anchors: ImageAnchor[] = [];

  const oneAnchorRegex = /<xdr:oneCellAnchor>([\s\S]*?)<\/xdr:oneCellAnchor>/g;
  while ((m = oneAnchorRegex.exec(drawingXml)) !== null) {
    const block = m[1];
    const fromRow = block.match(/<xdr:from>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/);
    const embed = block.match(/r:embed="(rId\d+)"/);
    if (fromRow && embed && relMap[embed[1]]) {
      const imgPath = relMap[embed[1]];
      anchors.push({
        row: parseInt(fromRow[1]),
        imagePath: imgPath,
        mime: imgPath.endsWith('.png') ? 'image/png' : 'image/jpeg'
      });
    }
  }

  const twoAnchorRegex = /<xdr:twoCellAnchor[^>]*>([\s\S]*?)<\/xdr:twoCellAnchor>/g;
  while ((m = twoAnchorRegex.exec(drawingXml)) !== null) {
    const block = m[1];
    const fromRow = block.match(/<xdr:from>[\s\S]*?<xdr:row>(\d+)<\/xdr:row>/);
    const embed = block.match(/r:embed="(rId\d+)"/);
    if (fromRow && embed && relMap[embed[1]]) {
      const imgPath = relMap[embed[1]];
      anchors.push({
        row: parseInt(fromRow[1]),
        imagePath: imgPath,
        mime: imgPath.endsWith('.png') ? 'image/png' : 'image/jpeg'
      });
    }
  }

  anchors.sort((a, b) => a.row - b.row);

  const imageMap = new Map<number, { data: Buffer; mime: string }>();
  for (const anchor of anchors) {
    const zipFile = zip.files[anchor.imagePath];
    if (zipFile) {
      const imgData = await zipFile.async('nodebuffer');
      imageMap.set(anchor.row, { data: imgData, mime: anchor.mime });
    }
  }

  return imageMap;
}

async function main() {
  const client = await pool.connect();

  try {
    await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_data BYTEA');
    await client.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_mime TEXT');

    const excelPath = 'attached_assets/FB6783_S61_re_1772511302128.xlsx';
    console.log('Extracting images from Excel...');
    const imageMap = await extractImagesFromExcel(excelPath);
    console.log(`Found ${imageMap.size} images`);

    const wb = XLSX.readFile(excelPath);
    const ws = wb.Sheets[wb.SheetNames[0]];
    const students = XLSX.utils.sheet_to_json(ws) as any[];

    let updated = 0;
    let notFound = 0;

    for (let i = 0; i < students.length; i++) {
      const s = students[i];
      const email = (s['CityUHK Email Address'] || '').trim();
      const fullName = (s['Full Name'] || '').trim();

      if (!fullName) continue;

      const effectiveEmail = (!email || email === 'NA')
        ? `${fullName.toLowerCase().replace(/\s+/g, '.')}@placeholder.cityu.edu.hk`
        : email;

      const rowIndex = i + 1;
      const imageData = imageMap.get(rowIndex);

      if (!imageData) {
        console.log(`No image for row ${rowIndex}: ${fullName}`);
        notFound++;
        continue;
      }

      const result = await client.query(
        'UPDATE users SET photo_data = $1, photo_mime = $2 WHERE email = $3 RETURNING id',
        [imageData.data, imageData.mime, effectiveEmail]
      );

      if (result.rows.length > 0) {
        updated++;
        const sizeKB = (imageData.data.length / 1024).toFixed(1);
        console.log(`Updated photo for ${fullName} (${sizeKB}KB ${imageData.mime})`);
      } else {
        console.log(`User not found in DB: ${effectiveEmail}`);
        notFound++;
      }
    }

    console.log(`\nPhoto import complete: ${updated} updated, ${notFound} not found/no image`);
  } catch (error) {
    console.error('Photo import failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
