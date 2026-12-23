package io.github.ivansacqo.tops;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(PageColourPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
