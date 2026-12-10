// Liga a câmera e usa o MediaPipe (roda dentro do navegador; nenhuma imagem é enviada).

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODELOS = 'https://storage.googleapis.com/mediapipe-models';

async function ligarCamera(video) {
  const fluxo = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
  const desligar = () => { fluxo.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  try {
    video.srcObject = fluxo;
    await video.play();

    const { FilesetResolver, FaceLandmarker, ObjectDetector } = await import(MP + '/vision_bundle.mjs');
    const arquivos = await FilesetResolver.forVisionTasks(MP + '/wasm');
    const rostos = await FaceLandmarker.createFromOptions(arquivos, {
      baseOptions: { modelAssetPath: MODELOS + '/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
      runningMode: 'VIDEO',
      numFaces: 1
    });
    const objetos = await ObjectDetector.createFromOptions(arquivos, {
      baseOptions: { modelAssetPath: MODELOS + '/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite' },
      runningMode: 'VIDEO',
      scoreThreshold: 0.35,
      categoryAllowlist: ['cell phone', 'person']
    });

    const historico = [];

    return {
      ler() {
        if (video.readyState < 2) return null;
        const agora = performance.now();
        const pontos = rostos.detectForVideo(video, agora).faceLandmarks[0];
        const achados = objetos.detectForVideo(video, agora).detections.map(d => d.categories[0]);
        const celulares = achados.filter(a => a.categoryName === 'cell phone').map(a => a.score);
        historico.push(Math.max(0, ...celulares));
        if (historico.length > CONFIG.celularOlhadas) historico.shift();
        return {
          rosto: pontos ? medirRosto(pontos) : null,
          pessoa: achados.some(a => a.categoryName === 'person'),
          celular: temCelular(historico)
        };
      },
      desligar() { desligar(); rostos.close(); objetos.close(); }
    };
  } catch (erro) {
    desligar();
    throw erro;
  }
}
