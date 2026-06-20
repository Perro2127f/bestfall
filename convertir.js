import assimpjs from 'assimpjs';
import fs from 'fs';

async function convertir() {
  console.log('⏳ Inicializando AssimpJS...');
  
  const ajs = await assimpjs();
  const fileList = new ajs.FileList();
  
  // Leer el FBX
  const fbxContent = fs.readFileSync('public/models/rabbit.fbx');
  fileList.AddFile('rabbit.fbx', fbxContent);
  
  console.log('⏳ Convirtiendo...');
  
  // Convertir a GLB
  const result = ajs.ConvertFileList(fileList, {
    format: 'glb'
  });
  
  if (result.IsSuccess()) {
    // Obtener el archivo GLB generado
    const glbFile = result.GetFile('rabbit.glb');
    
    if (glbFile) {
      fs.writeFileSync('public/models/rabbit_converted.glb', glbFile.GetContent());
      console.log('✅ rabbit_converted.glb creado con éxito!');
    } else {
      console.log('❌ No se encontró el archivo GLB en el resultado');
    }
  } else {
    console.log('❌ Error en la conversión:', result.GetErrorCode());
  }
}

convertir().catch(err => console.error('❌ Error:', err));