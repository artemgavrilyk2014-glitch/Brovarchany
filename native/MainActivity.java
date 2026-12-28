package com.brovarchany.game;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(SaveFile.class);
        super.onCreate(state);
    }

    @CapacitorPlugin(name = "SaveFile")
    public static class SaveFile extends Plugin {
        @PluginMethod public void exportJson(PluginCall call) {
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            intent.setType("application/json");
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.putExtra(Intent.EXTRA_TITLE, "Brovarchany.json");
            startActivityForResult(call, intent, "writeFile");
        }

        @ActivityCallback
        private void writeFile(PluginCall call, ActivityResult result) {
            if (call == null) return;
            Intent intent = result.getData();
            if (result.getResultCode() != RESULT_OK || intent == null || intent.getData() == null) {
                call.resolve();
                return;
            }
            try (OutputStream out = getContext().getContentResolver().openOutputStream(intent.getData(), "wt")) {
                out.write(call.getString("value", "").getBytes(StandardCharsets.UTF_8));
            } catch (Exception e) {
                call.reject("Не вдалося записати JSON", e);
                return;
            }
            call.resolve();
        }
    }
}
