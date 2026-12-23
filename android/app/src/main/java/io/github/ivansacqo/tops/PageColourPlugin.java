package io.github.ivansacqo.tops;

import android.content.res.Configuration;
import android.graphics.Color;
import android.view.View;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Older WebViews leave the strips behind the system bars to the window, so it takes the colour of the page. */
@CapacitorPlugin(name = "PageColour")
public class PageColourPlugin extends Plugin {

    private Integer colour;

    @PluginMethod
    public void set(PluginCall call) {
        colour = Color.parseColor(call.getString("colour", "#0C2A22"));
        paint();
        call.resolve();
    }

    /** Capacitor puts the colour of the Android theme back when the screen turns. */
    @Override
    protected void handleOnConfigurationChanged(Configuration newConfig) {
        super.handleOnConfigurationChanged(newConfig);
        if (colour != null) paint();
    }

    private void paint() {
        View window = getActivity().getWindow().getDecorView();
        window.post(() -> window.setBackgroundColor(colour));
    }
}
