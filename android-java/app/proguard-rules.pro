# Strip verbose debug logs in release APK builds
-assumenosideeffects class android.util.Log {
    public static int d(...);
    public static int v(...);
}
-keepattributes *Annotation*
-keep class com.madproject.bookmyshow.model.** { *; }
