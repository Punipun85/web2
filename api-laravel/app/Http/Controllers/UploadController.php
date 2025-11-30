<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\SupabaseService;

class UploadController extends Controller
{
    public function upload(Request $request)
    {
        $request->validate([
            "file" => "required|file|max:2048"
        ]);

        $file = $request->file('file');

        // bucket kamu di supabase (WAJIB benar)
        $bucket = "Publics"; // sesuaikan dengan bucket kamu

        // nama file unik
        $filePath = "uploads/" . time() . "_" . $file->getClientOriginalName();

        // instance service
        $service = new SupabaseService();

        // UPLOAD (3 parameter)
        $response = $service->upload(
            $bucket,
            $filePath,
            file_get_contents($file)
        );

        // Cek apakah gagal
        if (!$response->successful()) {
            return response()->json([
                "error" => "Upload to Supabase failed",
                "debug" => $response->body()
            ], 500);
        }

        // GET PUBLIC URL (2 parameter)
        $publicUrl = $service->publicUrl($bucket, $filePath);

        return response()->json([
            "message" => "uploaded",
            "url" => $publicUrl
        ]);
    }
}
