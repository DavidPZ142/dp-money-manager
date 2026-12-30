package org.dp.moneymanager.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * Saves exported files from the WebView. Android 10+ writes directly to the
 * public Downloads folder through MediaStore; older versions open the system
 * share sheet with a FileProvider URI because writing to Downloads requires a
 * runtime storage permission there.
 */
@CapacitorPlugin(name = "ExportSaver")
public class ExportPlugin extends Plugin {

    @PluginMethod
    public void save(PluginCall call) {
        String rawFilename = call.getString("filename");
        String mimeType = call.getString("mimeType", "application/octet-stream");
        String base64 = call.getString("base64");

        String chooserTitle = call.getString("chooserTitle");

        if (rawFilename == null || rawFilename.isEmpty() || base64 == null) {
            call.reject("Missing export data", "INVALID_ARGUMENT");
            return;
        }

        String filename = rawFilename.replaceAll("[\\\\/]", "_");
        byte[] bytes;

        try {
            bytes = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException error) {
            call.reject(
                "Invalid export data: " + errorDetail(error),
                "INVALID_ARGUMENT",
                error
            );
            return;
        }

        getBridge().execute(() -> {
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    saveToDownloads(filename, mimeType, bytes);
                    getActivity().runOnUiThread(() ->
                        Toast.makeText(
                            getContext(),
                            "Saved to Downloads/" + filename,
                            Toast.LENGTH_LONG
                        ).show()
                    );
                } else {
                    shareFromCache(filename, mimeType, bytes, chooserTitle);
                }

                JSObject result = new JSObject();
                result.put("filename", filename);
                call.resolve(result);
            } catch (IOException error) {
                call.reject(
                    "Unable to save export: " + errorDetail(error),
                    "SAVE_FAILED",
                    error
                );
            }
        });
    }

    /**
     * Always opens the system share sheet with a FileProvider URI so the user
     * can save the file to Google Drive or send it to another app, leaving the
     * default Downloads save() behavior intact.
     */
    @PluginMethod
    public void share(PluginCall call) {
        String rawFilename = call.getString("filename");
        String mimeType = call.getString("mimeType", "application/octet-stream");
        String base64 = call.getString("base64");
        String chooserTitle = call.getString("chooserTitle");

        if (rawFilename == null || rawFilename.isEmpty() || base64 == null) {
            call.reject("Missing export data", "INVALID_ARGUMENT");
            return;
        }

        String filename = rawFilename.replaceAll("[\\\\/]", "_");
        byte[] bytes;

        try {
            bytes = Base64.decode(base64, Base64.DEFAULT);
        } catch (IllegalArgumentException error) {
            call.reject(
                "Invalid export data: " + errorDetail(error),
                "INVALID_ARGUMENT",
                error
            );
            return;
        }

        getBridge().execute(() -> {
            try {
                shareFromCache(filename, mimeType, bytes, chooserTitle);

                JSObject result = new JSObject();
                result.put("filename", filename);
                call.resolve(result);
            } catch (IOException error) {
                call.reject(
                    "Unable to share export: " + errorDetail(error),
                    "SHARE_FAILED",
                    error
                );
            }
        });
    }

    private String errorDetail(Exception error) {
        String message = error.getMessage();
        return message == null || message.isEmpty()
            ? error.getClass().getSimpleName()
            : message;
    }

    private void saveToDownloads(String filename, String mimeType, byte[] bytes)
        throws IOException {
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
        values.put(MediaStore.MediaColumns.MIME_TYPE, mimeType);
        values.put(
            MediaStore.MediaColumns.RELATIVE_PATH,
            Environment.DIRECTORY_DOWNLOADS
        );
        values.put(MediaStore.MediaColumns.IS_PENDING, 1);

        Uri collection = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
        Uri uri = resolver.insert(collection, values);

        if (uri == null) {
            throw new IOException("Unable to create a Downloads entry");
        }

        try {
            try (
                OutputStream stream = resolver.openOutputStream(uri)
            ) {
                if (stream == null) {
                    throw new IOException("Unable to open the Downloads file");
                }
                stream.write(bytes);
                stream.flush();
            }

            ContentValues completed = new ContentValues();
            completed.put(MediaStore.MediaColumns.IS_PENDING, 0);
            resolver.update(uri, completed, null, null);
        } catch (IOException error) {
            resolver.delete(uri, null, null);
            throw error;
        }
    }

    private void shareFromCache(
        String filename,
        String mimeType,
        byte[] bytes,
        String chooserTitle
    ) throws IOException {
        File directory = new File(getContext().getCacheDir(), "exports");

        if (!directory.exists() && !directory.mkdirs()) {
            throw new IOException("Unable to create the export cache folder");
        }

        File file = new File(directory, filename);

        try (FileOutputStream stream = new FileOutputStream(file)) {
            stream.write(bytes);
            stream.flush();
        }

        Uri uri = FileProvider.getUriForFile(
            getContext(),
            getContext().getPackageName() + ".fileprovider",
            file
        );

        String title =
            chooserTitle != null && !chooserTitle.isEmpty()
                ? chooserTitle
                : "Export " + filename;

        getActivity().runOnUiThread(() -> {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType(mimeType);
            intent.putExtra(Intent.EXTRA_STREAM, uri);
            intent.putExtra(Intent.EXTRA_TITLE, filename);
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(intent, title);
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(chooser);
        });
    }
}
