<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class SupabaseService
{
    protected $baseUrl;
    protected $apiKey;

    public function __construct()
    {
        $this->baseUrl = env('SUPABASE_URL') . '/storage/v1/object';
        $this->apiKey = env('SUPABASE_SERVICE_ROLE_KEY');
    }

    public function upload($bucket, $filePath, $fileContent)
    {
        return Http::withHeaders([
            'apikey'       => $this->apiKey,
            'Authorization'=> 'Bearer ' . $this->apiKey,
            'Content-Type' => 'application/octet-stream',
        ])->withBody(
            $fileContent,
            'application/octet-stream'
        )->post("{$this->baseUrl}/{$bucket}/{$filePath}");
    }

    public function publicUrl($bucket, $path)
    {
        return env('SUPABASE_URL') . "/storage/v1/object/public/{$bucket}/{$path}";
    }
}
