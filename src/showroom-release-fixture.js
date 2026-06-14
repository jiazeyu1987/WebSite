import {
  ASSET_BASE_URL,
  RELEASE_CURRENT_ENDPOINT,
  RELEASE_MANIFEST_BASE,
  buildReleaseAssetUrl,
  buildReleaseDocumentUrl,
  buildReleaseManifestUrl,
  createDocumentIntegrityPayload,
  createManifestIntegrityPayload,
  createSha256Hex
} from "./showroom-api.js"

const textEncoder = new TextEncoder()

const createAssetBytes = (label, mimeType) => {
  if (mimeType.startsWith("image/")) {
    const svg = `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><rect width="1200" height="900" fill="#e8f0ff"/><text x="60" y="120" fill="#1c5fd4" font-size="64" font-family="Arial">${label}</text></svg>`
    return textEncoder.encode(svg)
  }

  return textEncoder.encode(`mock-audio:${label}`)
}

const createImageAsset = async (assetId, label, index = 0) => {
  const bytes = createAssetBytes(`${label}-${index}`, "image/svg+xml")
  const contentHash = await createSha256Hex(bytes)
  return {
    assetId,
    contentHash,
    assetType: "image",
    mimeType: "image/svg+xml",
    bytes: bytes.byteLength,
    body: bytes
  }
}

const createAudioAsset = async (assetId, label, index = 0) => {
  const bytes = createAssetBytes(`${label}-${index}`, "audio/mpeg")
  const contentHash = await createSha256Hex(bytes)
  return {
    assetId,
    contentHash,
    assetType: "audio",
    mimeType: "audio/mpeg",
    bytes: bytes.byteLength,
    body: bytes
  }
}

const createAttachmentAsset = async (assetId, label, assetType, mimeType, index = 0) => {
  const bytes = textEncoder.encode(`mock-${assetType}:${label}-${index}`)
  const contentHash = await createSha256Hex(bytes)
  return {
    assetId,
    contentHash,
    assetType,
    mimeType,
    bytes: bytes.byteLength,
    body: bytes
  }
}

export const createMockShowroomReleaseFixture = async ({
  websiteConfig,
  releaseId = "20260523T101500Z-a1b2c3d4e5f6",
  publishedAt = "2026-05-23T10:15:00Z",
  schemaVersion = 1
}) => {
  const assets = new Map()

  const ensureAsset = async (assetId, type, label, index = 0, mimeType = "") => {
    if (assets.has(assetId)) {
      return assets.get(assetId)
    }

    const asset =
      type === "audio"
        ? await createAudioAsset(assetId, label, index)
        : type === "image" && mimeType === ""
          ? await createImageAsset(assetId, label, index)
          : await createAttachmentAsset(assetId, label, type, mimeType, index)
    assets.set(assetId, asset)
    return asset
  }

  const companyHomeImage = await ensureAsset("company-home-image", "image", websiteConfig.company.homeImageUrl)
  const companyAudioZh = await ensureAsset("company-audio-zh", "audio", websiteConfig.company.audioZhUrl)
  const companyAudioEn = await ensureAsset("company-audio-en", "audio", websiteConfig.company.audioEnUrl)

  const productDetailDocuments = []
  const websiteIndex = {
    documentId: "website-index",
    kind: "website-index",
    releaseId,
    company: {
      companyId: String(websiteConfig.company.companyId),
      name: websiteConfig.company.name,
      nameEn: websiteConfig.company.nameEn,
      homeImage: {
        assetId: companyHomeImage.assetId,
        contentHash: companyHomeImage.contentHash,
        mimeType: companyHomeImage.mimeType,
        bytes: companyHomeImage.bytes
      },
      subtitleZh: websiteConfig.company.subtitleZh,
      subtitleEn: websiteConfig.company.subtitleEn,
      audioZh: {
        assetId: companyAudioZh.assetId,
        contentHash: companyAudioZh.contentHash,
        mimeType: companyAudioZh.mimeType,
        bytes: companyAudioZh.bytes
      },
      audioEn: {
        assetId: companyAudioEn.assetId,
        contentHash: companyAudioEn.contentHash,
        mimeType: companyAudioEn.mimeType,
        bytes: companyAudioEn.bytes
      },
      bilingualPublicFields: websiteConfig.company.bilingualPublicFields
    },
    showrooms: []
  }

  for (const [hallIndex, hall] of websiteConfig.showrooms.entries()) {
    const hallPreview = await ensureAsset(`hall-${hall.hallId}-preview`, "image", hall.previewImageUrl, hallIndex)
    const hallAudioZh = await ensureAsset(`hall-${hall.hallId}-audio-zh`, "audio", hall.audioZhUrl)
    const hallAudioEn = await ensureAsset(`hall-${hall.hallId}-audio-en`, "audio", hall.audioEnUrl)
    const showroomEntry = {
      hallId: String(hall.hallId),
      hallCode: hall.hallCode,
      name: hall.name,
      nameEn: hall.nameEn,
      description: hall.description,
      descriptionEn: hall.descriptionEn,
      previewImage: {
        assetId: hallPreview.assetId,
        contentHash: hallPreview.contentHash,
        mimeType: hallPreview.mimeType,
        bytes: hallPreview.bytes
      },
      audioZh: {
        assetId: hallAudioZh.assetId,
        contentHash: hallAudioZh.contentHash,
        mimeType: hallAudioZh.mimeType,
        bytes: hallAudioZh.bytes
      },
      audioEn: {
        assetId: hallAudioEn.assetId,
        contentHash: hallAudioEn.contentHash,
        mimeType: hallAudioEn.mimeType,
        bytes: hallAudioEn.bytes
      },
      items: []
    }

    for (const [productIndex, product] of hall.products.entries()) {
      const preview = await ensureAsset(
        `product-${product.productId}-preview`,
        "image",
        product.previewImageUrl,
        productIndex
      )
      const audioZh = await ensureAsset(`product-${product.productId}-audio-zh`, "audio", product.audioZhUrl)
      const audioEn = await ensureAsset(`product-${product.productId}-audio-en`, "audio", product.audioEnUrl)
      const detailDocumentId = `product-detail-${product.productId}`
      if (!Array.isArray(product.attachments)) {
        throw new Error(`products[${productIndex}].attachments is required.`)
      }
      const attachments = []
      for (const [attachmentIndex, attachment] of product.attachments.entries()) {
        const attachmentAssetId = `product-${product.productId}-attachment-${attachment.fileId}`
        const attachmentAsset = await ensureAsset(
          attachmentAssetId,
          attachment.assetType,
          attachment.originalName,
          attachmentIndex,
          attachment.mimeType
        )
        attachments.push({
          assetType: attachment.assetType,
          fileId: String(attachment.fileId),
          originalName: attachment.originalName,
          mimeType: attachmentAsset.mimeType,
          bytes: attachmentAsset.bytes,
          displayOrder: attachment.displayOrder,
          assetId: attachmentAsset.assetId,
          contentHash: attachmentAsset.contentHash
        })
      }
      showroomEntry.items.push({
        itemType: "PRODUCT",
        itemId: String(product.productId),
        itemCode: product.productCode,
        productId: String(product.productId),
        productCode: product.productCode,
        nameCn: product.nameCn,
        nameEn: product.nameEn,
        incompleteFlag: Boolean(product.incompleteFlag),
        previewImage: {
          assetId: preview.assetId,
          contentHash: preview.contentHash,
          mimeType: preview.mimeType,
          bytes: preview.bytes
        },
        layoutX: product.layoutX,
        layoutY: product.layoutY,
        layoutWidth: product.layoutWidth,
        layoutHeight: product.layoutHeight,
        detailDocumentId
      })
      productDetailDocuments.push({
        documentId: detailDocumentId,
        kind: "product-detail",
        releaseId,
        productId: String(product.productId),
        subtitleZh: product.subtitleZh,
        subtitleEn: product.subtitleEn,
        audioZh: {
          assetId: audioZh.assetId,
          contentHash: audioZh.contentHash,
          mimeType: audioZh.mimeType,
          bytes: audioZh.bytes
        },
        audioEn: {
          assetId: audioEn.assetId,
          contentHash: audioEn.contentHash,
          mimeType: audioEn.mimeType,
          bytes: audioEn.bytes
        },
        bilingualPublicFields: product.bilingualPublicFields,
        attachments
      })
    }

    websiteIndex.showrooms.push(showroomEntry)
  }

  const websiteIndexHash = await createSha256Hex(createDocumentIntegrityPayload(websiteIndex))
  websiteIndex.contentHash = websiteIndexHash

  const documents = [
    {
      documentId: websiteIndex.documentId,
      kind: websiteIndex.kind,
      contentHash: websiteIndexHash,
      bytes: textEncoder.encode(JSON.stringify(websiteIndex)).byteLength
    }
  ]

  for (const detailDocument of productDetailDocuments) {
    detailDocument.contentHash = await createSha256Hex(createDocumentIntegrityPayload(detailDocument))
    documents.push({
      documentId: detailDocument.documentId,
      kind: detailDocument.kind,
      productId: detailDocument.productId,
      contentHash: detailDocument.contentHash,
      bytes: textEncoder.encode(JSON.stringify(detailDocument)).byteLength
    })
  }

  const manifest = {
    releaseId,
    schemaVersion,
    manifestHash: "",
    publishedAt,
    rootDocumentId: websiteIndex.documentId,
    documents,
    assets: Array.from(assets.values()).map((asset) => ({
      assetId: asset.assetId,
      contentHash: asset.contentHash,
      assetType: asset.assetType,
      mimeType: asset.mimeType,
      bytes: asset.bytes,
      referencedBy:
        asset.assetId === "company-home-image" || asset.assetId === "company-audio-zh" || asset.assetId === "company-audio-en"
          ? ["website-index"]
          : asset.assetId.startsWith("hall-") && asset.assetId.includes("-audio-")
            ? ["website-index"]
          : asset.assetId.includes("-preview")
            ? ["website-index"]
            : [`product-detail-${asset.assetId.split("-")[1]}`]
    }))
  }

  manifest.manifestHash = await createSha256Hex(createManifestIntegrityPayload(manifest))
  const manifestText = JSON.stringify(manifest)
  const probe = {
    releaseId,
    schemaVersion,
    manifestHash: manifest.manifestHash,
    publishedAt,
    rootDocumentId: websiteIndex.documentId,
    documentCount: manifest.documents.length,
    assetCount: manifest.assets.length,
    installBytes:
      textEncoder.encode(manifestText).byteLength +
      manifest.documents.reduce((total, document) => total + document.bytes, 0) +
      manifest.assets.reduce((total, asset) => total + asset.bytes, 0)
  }

  const documentMap = new Map([
    [websiteIndex.documentId, websiteIndex],
    ...productDetailDocuments.map((document) => [document.documentId, document])
  ])

  return {
    probe,
    manifest,
    documents: documentMap,
    assets,
    buildRoutes: ({
      currentEndpoint = RELEASE_CURRENT_ENDPOINT,
      manifestBaseUrl = RELEASE_MANIFEST_BASE,
      assetBaseUrl = ASSET_BASE_URL
    } = {}) => ({
      currentEndpoint,
      manifestUrl: buildReleaseManifestUrl(releaseId, { manifestBaseUrl }),
      documentUrls: new Map(
        Array.from(documentMap.keys(), (documentId) => [
          documentId,
          buildReleaseDocumentUrl(releaseId, documentId, { manifestBaseUrl })
        ])
      ),
      assetUrls: new Map(
        Array.from(assets.values(), (asset) => [
          `${asset.assetId}::${asset.contentHash}`,
          buildReleaseAssetUrl(asset.assetId, asset.contentHash, { assetBaseUrl })
        ])
      )
    })
  }
}
