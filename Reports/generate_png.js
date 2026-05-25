const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'diagrams_src');
const outDir = path.join(__dirname, 'diagrams_png');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.mmd'));

console.log(`Bắt đầu render ${files.length} sơ đồ bằng công cụ chuẩn mmdc (Puppeteer)...`);

for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const destPath = path.join(outDir, file.replace('.mmd', '.png'));
    console.log(`Đang vẽ: ${file} -> ${path.basename(destPath)}`);
    try {
        // Run mmdc with white background (-b white), default theme (-t default), and scale 2 for high resolution (-s 2)
        execSync(`npx mmdc -i "${srcPath}" -o "${destPath}" -b white -t default -s 3`, { stdio: 'inherit' });
        console.log(`✅ Thành công: ${file}`);
    } catch (e) {
        console.error(`❌ Lỗi khi render ${file}:`, e.message);
    }
}
console.log('🎉 Hoàn tất toàn bộ render bằng mmdc!');
