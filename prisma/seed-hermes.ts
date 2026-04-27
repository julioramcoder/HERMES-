import { prisma } from "@/lib/prisma";

async function main() {
  console.log("Seeding...");

  const processData = [
    { name: "Recepción y registro de paquetes", order: 1 },
    { name: "Clasificación y almacenamiento", order: 2 },
    { name: "Ruta y despacho de envíos", order: 3 },
    { name: "Entrega al cliente", order: 4 },
  ];

  const processes = [];

  for (const item of processData) {
    let process = await prisma.process.findFirst({
      where: {
        order: item.order,
      },
    });

    if (!process) {
      process = await prisma.process.create({
        data: item,
      });
    }

    processes.push(process);
  }

  const questionsByProcess = [
    [
      "Todo paquete debe ser registrado en el sistema antes de ser almacenado.",
      "El registro del paquete incluye peso, destino y remitente.",
      "Se puede omitir el registro si el paquete es pequeño.",
      "El código de seguimiento es obligatorio para cada paquete.",
      "Los paquetes pueden registrarse manualmente sin sistema.",
      "El registro garantiza trazabilidad del paquete.",
      "No es necesario validar los datos del remitente.",
      "El registro se realiza una sola vez por paquete.",
      "Se deben verificar daños al recibir el paquete.",
      "El registro asegura control logístico.",
    ],
    [
      "Los paquetes deben clasificarse según su destino.",
      "El almacenamiento depende del tipo de paquete.",
      "Se pueden mezclar paquetes frágiles con pesados.",
      "Cada paquete debe ir en su zona asignada.",
      "La clasificación mejora eficiencia.",
      "No es necesario etiquetar los paquetes.",
      "El orden en almacén no importa.",
      "La clasificación evita errores de envío.",
      "El almacenamiento debe ser seguro.",
      "Se pueden cambiar paquetes de lugar sin registro.",
    ],
    [
      "Las rutas deben planificarse antes del despacho.",
      "El despacho incluye verificación de paquetes.",
      "Se pueden enviar paquetes sin ruta definida.",
      "Las rutas optimizan tiempos de entrega.",
      "El vehículo debe estar en condiciones óptimas.",
      "No es necesario registrar salida de paquetes.",
      "El despacho debe documentarse.",
      "Las rutas pueden cambiar sin control.",
      "El despacho incluye control de carga.",
      "Se puede omitir revisión final.",
    ],
    [
      "La entrega debe confirmarse con el cliente.",
      "El cliente debe firmar al recibir.",
      "Se puede dejar paquete sin confirmación.",
      "La entrega debe registrarse en sistema.",
      "El repartidor verifica identidad del cliente.",
      "No es necesario registrar la entrega.",
      "La entrega garantiza cierre del proceso.",
      "Se pueden entregar paquetes a terceros sin control.",
      "El cliente puede rechazar el paquete.",
      "La entrega debe ser puntual.",
    ],
  ];

  for (let i = 0; i < processes.length; i++) {
    const process = processes[i];

    const evaluation = await prisma.evaluation.upsert({
      where: {
        processId: process.id,
      },
      update: {
        title: `Evaluación - ${process.name}`,
        status: "ACTIVE",
      },
      create: {
        title: `Evaluación - ${process.name}`,
        processId: process.id,
        status: "ACTIVE",
      },
    });

    await prisma.question.deleteMany({
      where: {
        evaluationId: evaluation.id,
      },
    });

    for (let j = 0; j < questionsByProcess[i].length; j++) {
      const text = questionsByProcess[i][j];

      await prisma.question.create({
        data: {
          evaluationId: evaluation.id,
          text,
          order: j + 1,
          points: 10,
          options: {
            create: [
              {
                text: "Verdadero",
                isCorrect: j % 2 === 0,
              },
              {
                text: "Falso",
                isCorrect: j % 2 !== 0,
              },
            ],
          },
        },
      });
    }
  }

  console.log("Seed completado");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });