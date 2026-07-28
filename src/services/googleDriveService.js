const GOOGLE_IDENTITY_SCRIPT = "https://accounts.google.com/gsi/client";
const DRIVE_FOLDER_NAME = "Musician Tools";
const DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";

function getGoogleClientId() {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
}

function getGoogleApiKey() {
  return import.meta.env.VITE_GOOGLE_API_KEY || "";
}

function getOfficialDriveFolderId() {
  return import.meta.env.VITE_OFFICIAL_DRIVE_FOLDER_ID || "";
}

function loadGoogleIdentityServices() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${GOOGLE_IDENTITY_SCRIPT}"]`
    );

    if (existingScript) {
      existingScript.addEventListener("load", resolve, { once: true });
      existingScript.addEventListener("error", reject, { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_IDENTITY_SCRIPT;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export async function requestDriveAccessToken() {
  const clientId = getGoogleClientId();

  if (!clientId) {
    throw new Error("Google Client ID is not configured.");
  }

  await loadGoogleIdentityServices();

  return new Promise((resolve, reject) => {
    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error));
          return;
        }

        resolve(response.access_token);
      }
    });

    tokenClient.requestAccessToken({ prompt: "consent" });
  });
}

async function driveFetch(accessToken, url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Google Drive request failed: ${response.status}`);
  }

  return response;
}

function buildDriveQuery(query) {
  return encodeURIComponent(query);
}

async function findMusicianToolsFolder(accessToken) {
  const query = [
    `name = '${DRIVE_FOLDER_NAME}'`,
    `mimeType = '${DRIVE_FOLDER_MIME_TYPE}'`,
    "trashed = false"
  ].join(" and ");
  const url = `https://www.googleapis.com/drive/v3/files?q=${buildDriveQuery(
    query
  )}&fields=files(id,name)&spaces=drive&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const response = await driveFetch(accessToken, url);
  const data = await response.json();
  return data.files?.[0] || null;
}

export async function findOrCreateMusicianToolsFolder(accessToken) {
  const existingFolder = await findMusicianToolsFolder(accessToken);

  if (existingFolder) {
    return existingFolder;
  }

  const response = await driveFetch(
    accessToken,
    "https://www.googleapis.com/drive/v3/files?supportsAllDrives=true",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: DRIVE_FOLDER_NAME,
        mimeType: DRIVE_FOLDER_MIME_TYPE
      })
    }
  );

  return response.json();
}

async function findScoreFile(accessToken, folderId, fileName) {
  const query = [
    `name = '${fileName}'`,
    `'${folderId}' in parents`,
    "trashed = false"
  ].join(" and ");
  const url = `https://www.googleapis.com/drive/v3/files?q=${buildDriveQuery(
    query
  )}&fields=files(id,name,modifiedTime)&spaces=drive&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const response = await driveFetch(accessToken, url);
  const data = await response.json();
  return data.files?.[0] || null;
}

function createMultipartBody(metadata, score) {
  const boundary = `musician_tools_${Date.now()}`;
  const content = JSON.stringify(score, null, 2);

  return {
    boundary,
    body: [
      `--${boundary}`,
      "Content-Type: application/json; charset=UTF-8",
      "",
      JSON.stringify(metadata),
      `--${boundary}`,
      "Content-Type: application/json; charset=UTF-8",
      "",
      content,
      `--${boundary}--`
    ].join("\r\n")
  };
}

async function createScoreFile(accessToken, folderId, fileName, score) {
  const metadata = {
    name: fileName,
    parents: [folderId],
    mimeType: "application/json"
  };
  const { boundary, body } = createMultipartBody(metadata, score);
  const response = await driveFetch(
    accessToken,
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id&supportsAllDrives=true",
    {
      method: "POST",
      headers: {
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body
    }
  );

  return response.json();
}

async function updateScoreFile(accessToken, fileId, score) {
  await driveFetch(
    accessToken,
    `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media&supportsAllDrives=true`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: JSON.stringify(score, null, 2)
    }
  );
}

export async function savePersonalScoreToDrive(accessToken, score, currentUser) {
  const folder = await findOrCreateMusicianToolsFolder(accessToken);
  const now = new Date().toISOString();
  const scoreToSave = {
    ...score,
    libraryType: "personal",
    ownerUid: currentUser.uid,
    ownerEmail: currentUser.email || "",
    updatedAt: now
  };
  const fileName = `${scoreToSave.songId}.musician.json`;
  const existingFile = await findScoreFile(accessToken, folder.id, fileName);

  if (existingFile) {
    await updateScoreFile(accessToken, existingFile.id, scoreToSave);

    return { driveFileId: existingFile.id, score: scoreToSave };
  }

  const createdFile = await createScoreFile(accessToken, folder.id, fileName, scoreToSave);

  return { driveFileId: createdFile.id, score: scoreToSave };
}

export async function listPersonalScoresFromDrive(accessToken) {
  const folder = await findOrCreateMusicianToolsFolder(accessToken);
  const query = [
    `'${folder.id}' in parents`,
    "name contains '.musician.json'",
    "trashed = false"
  ].join(" and ");
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${buildDriveQuery(
    query
  )}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&spaces=drive`;
  const response = await driveFetch(accessToken, listUrl);
  const data = await response.json();
  const files = data.files || [];

  return Promise.all(
    files.map(async (file) => {
      const contentResponse = await driveFetch(
        accessToken,
      `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&supportsAllDrives=true`
      );
      const score = await contentResponse.json();

      return {
        driveFileId: file.id,
        modifiedTime: file.modifiedTime,
        score
      };
    })
  );
}

export function getConfiguredOfficialDriveFolderId() {
  return getOfficialDriveFolderId();
}

export async function saveOfficialScoreToDrive(accessToken, score, currentUser) {
  const folderId = getOfficialDriveFolderId();

  if (!folderId) {
    throw new Error("Official Drive folder ID is not configured.");
  }

  const now = new Date().toISOString();
  const publishedAt = score.officialLibrary?.publishedAt || now;
  const scoreToSave = {
    ...score,
    libraryType: "official",
    visibility: "public",
    ownerUid: score.ownerUid || currentUser.uid,
    ownerEmail: score.ownerEmail || currentUser.email || "",
    lineSearchEnabled: Boolean(score.lineSearchEnabled),
    officialLibrary: {
      enabled: true,
      publishedByUid: currentUser.uid,
      publishedByEmail: currentUser.email || "",
      publishedAt
    },
    updatedAt: now
  };
  const fileName = `${scoreToSave.songId}.musician.json`;
  const existingFile = await findScoreFile(accessToken, folderId, fileName);

  if (existingFile) {
    await updateScoreFile(accessToken, existingFile.id, scoreToSave);
    return { driveFileId: existingFile.id, score: scoreToSave };
  }

  const createdFile = await createScoreFile(accessToken, folderId, fileName, scoreToSave);
  return { driveFileId: createdFile.id, score: scoreToSave };
}

export async function listOfficialScoresFromDrive(accessToken) {
  const folderId = getOfficialDriveFolderId();

  if (!folderId) {
    throw new Error("Official Drive folder ID is not configured.");
  }

  const query = [
    `'${folderId}' in parents`,
    "name contains '.musician.json'",
    "trashed = false"
  ].join(" and ");
  const listUrl = `https://www.googleapis.com/drive/v3/files?q=${buildDriveQuery(
    query
  )}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&spaces=drive&supportsAllDrives=true&includeItemsFromAllDrives=true`;
  const response = await driveFetch(accessToken, listUrl);
  const data = await response.json();
  const files = data.files || [];

  return Promise.all(
    files.map(async (file) => {
      const contentResponse = await driveFetch(
        accessToken,
        `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media&supportsAllDrives=true`
      );
      const score = await contentResponse.json();

      return {
        driveFileId: file.id,
        modifiedTime: file.modifiedTime,
        score
      };
    })
  );
}

export async function updateOfficialScoreFile(accessToken, driveFileId, score) {
  await updateScoreFile(accessToken, driveFileId, score);
}

export async function deleteOfficialScoreFile(accessToken, driveFileId) {
  await driveFetch(
    accessToken,
    `https://www.googleapis.com/drive/v3/files/${driveFileId}?supportsAllDrives=true`,
    {
      method: "DELETE"
    }
  );
}

export async function readPublicDriveJsonFile(driveFileId) {
  const apiKey = getGoogleApiKey();

  if (!apiKey) {
    throw new Error("Google API key is not configured.");
  }

  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${driveFileId}?alt=media&key=${apiKey}&supportsAllDrives=true`
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Public Drive request failed: ${response.status}`);
  }

  return response.json();
}
